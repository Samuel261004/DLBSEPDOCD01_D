export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
}

export interface AuthResponse {
  email: string;
}

export interface OrderItem {
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: number;
  customerEmail: string;
  status: 'PAID' | 'PAYMENT_FAILED';
  total: number;
  createdAt: string;
  items: OrderItem[];
}

export interface CreateOrderRequest {
  items: Array<{ productId: number; quantity: number }>;
  simulatePaymentFailure: boolean;
}
