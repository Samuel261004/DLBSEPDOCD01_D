import { FormEvent, useEffect, useMemo, useState } from 'react';
import { api, basicAuthorization } from './api';
import type { Order, Product } from './models';

type Section = 'shop' | 'account' | 'orders' | 'cart';
type Cart = Record<number, number>;

const formatPrice = (price: number) =>
  `${price.toFixed(2).replace('.', ',')} €`;

export default function App() {
  const [section, setSection] = useState<Section>('shop');
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<Cart>({});
  const [authorization, setAuthorization] = useState(() => sessionStorage.getItem('storeAuth') ?? '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [registering, setRegistering] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [simulatePaymentFailure, setSimulatePaymentFailure] = useState(false);

  const currentUser = authorization
    ? sessionStorage.getItem('storeEmail')
    : null;

  useEffect(() => {
    let active = true;
    api.products()
      .then((result) => {
        if (active) setProducts(result);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Produkte konnten nicht geladen werden.');
      })
      .finally(() => {
        if (active) setLoadingProducts(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (section !== 'orders' || !authorization) return;
    let active = true;
    api.orders(authorization)
      .then((result) => {
        if (active) setOrders(result);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Bestellungen konnten nicht geladen werden.');
      });
    return () => { active = false; };
  }, [authorization, section]);

  const visibleProducts = useMemo(() => products.filter((product) =>
    `${product.name} ${product.category}`.toLowerCase().includes(query.toLowerCase())
  ), [products, query]);

  const cartItems = products.filter((product) => cart[product.id]);
  const cartTotal = cartItems.reduce(
    (total, product) => total + product.price * cart[product.id],
    0
  );
  const cartCount = Object.values(cart).reduce((total, quantity) => total + quantity, 0);

  const addToCart = (product: Product) => {
    setCart((items) => ({
      ...items,
      [product.id]: Math.min((items[product.id] ?? 0) + 1, product.stock)
    }));
    setNotice(`${product.name} wurde in den Warenkorb gelegt.`);
    setError('');
  };

  const submitAuthentication = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setNotice('');
    const normalizedEmail = email.trim().toLowerCase();
    try {
      if (registering) {
        await api.register(normalizedEmail, password);
      }
      const credential = basicAuthorization(normalizedEmail, password);
      const user = await api.currentUser(credential);
      sessionStorage.setItem('storeAuth', credential);
      sessionStorage.setItem('storeEmail', user.email);
      setAuthorization(credential);
      setEmail(user.email);
      setPassword('');
      setRegistering(false);
      setNotice(`Angemeldet als ${user.email}.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Anmeldung fehlgeschlagen.');
    }
  };

  const logout = async () => {
    if (authorization) {
      try {
        await api.logout(authorization);
      } catch {
        setError('Abmeldung konnte nicht bestätigt werden. Die lokale Sitzung wurde trotzdem beendet.');
      }
    }
    sessionStorage.removeItem('storeAuth');
    sessionStorage.removeItem('storeEmail');
    setAuthorization('');
    setOrders([]);
    setSection('shop');
    setNotice('Du bist abgemeldet.');
  };

  const submitOrder = async () => {
    if (!authorization) {
      setError('Bitte melde dich vor dem Bestellen an.');
      setSection('account');
      return;
    }
    setError('');
    setNotice('');
    try {
      const order = await api.createOrder(authorization, {
        items: cartItems.map((product) => ({ productId: product.id, quantity: cart[product.id] })),
        simulatePaymentFailure
      });
      if (order.status === 'PAID') {
        setCart({});
        setNotice(`Bestellung #${order.id} wurde bestätigt.`);
      } else {
        setNotice(`Zahlung für Bestellung #${order.id} fehlgeschlagen. Es wurde nichts abgebucht.`);
      }
      setOrders((existing) => [order, ...existing]);
      setSection('orders');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Bestellung konnte nicht abgeschlossen werden.');
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setSection('shop')}>NORDLICHT<span>.</span></button>
        <nav aria-label="Hauptnavigation">
          <button className={section === 'shop' ? 'nav-link active' : 'nav-link'} onClick={() => setSection('shop')}>Shop</button>
          <button className={section === 'account' ? 'nav-link active' : 'nav-link'} onClick={() => setSection('account')}>Mein Konto</button>
          <button className={section === 'orders' ? 'nav-link active' : 'nav-link'} onClick={() => setSection('orders')}>Bestellungen</button>
        </nav>
        <button className="cart" onClick={() => setSection('cart')} aria-label={`Warenkorb, ${cartCount} Artikel`}>
          Warenkorb <strong>{cartCount}</strong>
        </button>
      </header>

      <main>
        {error && <p className="message error" role="alert">{error}</p>}
        {notice && <p className="message success" role="status">{notice}</p>}

        {section === 'shop' && (
          <>
            <section className="hero">
              <div>
                <p className="eyebrow">DIE NEUE KOLLEKTION</p>
                <h1>Weniger, aber<br /><em>besser.</em></h1>
                <p className="hero-copy">Entdecke ausgewählte Essentials für deinen Alltag.</p>
                <a className="primary-button" href="#products">Kollektion entdecken</a>
              </div>
              <div className="hero-art" aria-label="Abstrakte Produktillustration">
                <div className="sun" />
                <div className="arch" />
                <div className="art-caption">OBJECTS FOR EVERYDAY</div>
              </div>
            </section>

            <section id="products" className="products-section">
              <div className="section-heading">
                <div><p className="eyebrow">AUSGEWÄHLT FÜR DICH</p><h2>Unsere Produkte</h2></div>
                <label className="search-label">
                  <span className="sr-only">Produkte suchen</span>
                  <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Produkt suchen …" />
                </label>
              </div>
              {loadingProducts && <p role="status">Produkte werden geladen …</p>}
              <div className="product-grid">
                {visibleProducts.map((product, index) => (
                  <article className="product-card" key={product.id}>
                    <div className={`product-art product-art-${(index % 3) + 1}`}><span>{product.category}</span></div>
                    <div className="product-info">
                      <div><h3>{product.name}</h3><p>{product.stock > 0 ? `${product.stock} auf Lager` : 'Ausverkauft'}</p></div>
                      <strong>{formatPrice(product.price)}</strong>
                    </div>
                    <button className="text-button" onClick={() => setSelectedProduct(product)}>Details zu {product.name}</button>
                    <button className="add-button" disabled={product.stock === 0 || (cart[product.id] ?? 0) >= product.stock} onClick={() => addToCart(product)}>
                      {product.stock === 0 ? 'Nicht verfügbar' : 'In den Warenkorb'}
                    </button>
                  </article>
                ))}
                {!loadingProducts && visibleProducts.length === 0 && <p role="status">Keine passenden Produkte gefunden.</p>}
              </div>
            </section>
          </>
        )}

        {section === 'account' && (
          <section className="simple-panel">
            <p className="eyebrow">MODUL 1 · AUTHENTIFIZIERUNG</p>
            <h1>{currentUser ? 'Willkommen zurück.' : registering ? 'Konto erstellen.' : 'Willkommen zurück.'}</h1>
            {currentUser ? (
              <>
                <p>Du bist als <strong>{currentUser}</strong> angemeldet.</p>
                <button className="primary-button" onClick={logout}>Abmelden</button>
              </>
            ) : (
              <>
                <p>{registering ? 'Erstelle ein Konto für deinen Einkauf.' : 'Melde dich an oder erstelle ein neues Konto.'}</p>
                <form onSubmit={submitAuthentication}>
                  <label>E-Mail-Adresse<input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@beispiel.de" /></label>
                  <label>Passwort<input type="password" required autoComplete={registering ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Mindestens 8 Zeichen, Groß-/Kleinbuchstabe und Zahl" /></label>
                  <button className="primary-button" type="submit">{registering ? 'Registrieren' : 'Anmelden'}</button>
                </form>
                <button className="text-button" onClick={() => { setRegistering(!registering); setError(''); }}>
                  {registering ? 'Ich habe bereits ein Konto' : 'Neues Konto erstellen'}
                </button>
              </>
            )}
          </section>
        )}

        {section === 'cart' && (
          <section className="simple-panel">
            <p className="eyebrow">MODUL 3 · AUFTRAGSVERARBEITUNG</p>
            <h1>Dein Warenkorb.</h1>
            {cartItems.length === 0 ? <p className="empty-state">Dein Warenkorb ist noch leer.</p> : (
              <>
                <ul className="cart-items">
                  {cartItems.map((product) => (
                    <li key={product.id}>
                      <span>{product.name} · {cart[product.id]} × {formatPrice(product.price)}</span>
                      <button className="text-button" onClick={() => setCart((items) => {
                        const next = { ...items };
                        delete next[product.id];
                        return next;
                      })}>Entfernen</button>
                    </li>
                  ))}
                </ul>
                <p className="order-total">Gesamt: <strong>{formatPrice(cartTotal)}</strong></p>
                <label className="checkbox-label">
                  <input type="checkbox" checked={simulatePaymentFailure} onChange={(event) => setSimulatePaymentFailure(event.target.checked)} />
                  Zahlungsfehler für den Test simulieren
                </label>
                <button className="primary-button" onClick={submitOrder}>Kostenpflichtig bestellen (Demo)</button>
              </>
            )}
          </section>
        )}

        {section === 'orders' && (
          <section className="simple-panel">
            <p className="eyebrow">MODUL 3 · AUFTRAGSVERARBEITUNG</p>
            <h1>Deine Bestellungen.</h1>
            {!authorization ? <p>Bitte melde dich an, um deine Bestellungen zu sehen.</p> : orders.length === 0 ? (
              <p className="empty-state">Noch keine Bestellungen vorhanden.</p>
            ) : (
              <div className="order-list">
                {orders.map((order) => (
                  <article className="order-card" key={order.id}>
                    <h2>Bestellung #{order.id}</h2>
                    <p>Status: <strong>{order.status === 'PAID' ? 'Bezahlt' : 'Zahlung fehlgeschlagen'}</strong></p>
                    <p>{order.items.map((item) => `${item.quantity} × ${item.productName}`).join(', ')}</p>
                    <p>Gesamt: <strong>{formatPrice(order.total)}</strong></p>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {selectedProduct && (
        <div className="dialog-backdrop" role="presentation" onClick={() => setSelectedProduct(null)}>
          <section className="product-dialog" role="dialog" aria-modal="true" aria-labelledby="product-dialog-title" onClick={(event) => event.stopPropagation()}>
            <button className="dialog-close" aria-label="Details schließen" onClick={() => setSelectedProduct(null)}>×</button>
            <p className="eyebrow">{selectedProduct.category}</p>
            <h2 id="product-dialog-title">{selectedProduct.name}</h2>
            <p>{selectedProduct.stock > 0 ? `${selectedProduct.stock} Stück verfügbar` : 'Derzeit ausverkauft'}</p>
            <strong>{formatPrice(selectedProduct.price)}</strong>
            <button className="add-button" disabled={selectedProduct.stock === 0} onClick={() => { addToCart(selectedProduct); setSelectedProduct(null); }}>
              In den Warenkorb
            </button>
          </section>
        </div>
      )}

      <footer><span>NORDLICHT.</span><span>Ein Demo-Shop für AP4–AP6 · Keine echten Zahlungen</span></footer>
    </div>
  );
}
