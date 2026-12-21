import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { api } from './api';
import type { Product } from './models';

jest.mock('./api', () => ({
  api: {
    products: jest.fn(),
    register: jest.fn(),
    currentUser: jest.fn(),
    orders: jest.fn(),
    createOrder: jest.fn(),
    logout: jest.fn()
  },
  basicAuthorization: jest.fn(() => 'Basic test-credentials')
}));

const products: Product[] = [
  { id: 1, name: 'Urban Rucksack', category: 'Accessoires', price: 59.9, stock: 12 },
  { id: 2, name: 'Everyday Sneaker', category: 'Schuhe', price: 89, stock: 7 },
  { id: 3, name: 'Minimal Watch', category: 'Accessoires', price: 119, stock: 0 }
];

describe('E-Commerce-Oberfläche', () => {
  beforeEach(() => {
    sessionStorage.clear();
    jest.clearAllMocks();
    jest.mocked(api.products).mockResolvedValue(products);
    jest.mocked(api.orders).mockResolvedValue([]);
  });

  test('zeigt Produkte aus der Produkt-API und filtert die Suche', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByText('Urban Rucksack')).toBeInTheDocument();
    await user.type(screen.getByPlaceholderText('Produkt suchen …'), 'Sneaker');
    expect(screen.getByText('Everyday Sneaker')).toBeInTheDocument();
    expect(screen.queryByText('Urban Rucksack')).not.toBeInTheDocument();
  });

  test('zeigt Produktdetails und verwaltet den Warenkorb', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Urban Rucksack');
    await user.click(screen.getByRole('button', { name: 'Details zu Urban Rucksack' }));
    expect(screen.getByRole('dialog')).toHaveTextContent('59,90 €');
    await user.click(screen.getByRole('button', { name: 'Details schließen' }));
    await user.click(screen.getAllByRole('button', { name: 'In den Warenkorb' })[0]);
    expect(screen.getByRole('button', { name: 'Warenkorb, 1 Artikel' })).toBeInTheDocument();
  });

  test('meldet ein Konto an und beendet die Sitzung', async () => {
    const user = userEvent.setup();
    jest.mocked(api.currentUser).mockResolvedValue({ email: 'kunde@example.test' });
    jest.mocked(api.logout).mockResolvedValue(undefined);
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Mein Konto' }));
    await user.type(screen.getByLabelText('E-Mail-Adresse'), 'kunde@example.test');
    await user.type(screen.getByLabelText('Passwort'), 'StrongPass1');
    await user.click(screen.getByRole('button', { name: 'Anmelden' }));

    expect(await screen.findByText('kunde@example.test', { selector: 'strong' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Abmelden' }));
    await waitFor(() => expect(sessionStorage.getItem('storeAuth')).toBeNull());
  });
});
