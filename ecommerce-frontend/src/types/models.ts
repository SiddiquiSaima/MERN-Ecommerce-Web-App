export type User = {
  _id: string;
  name: string;
  email: string;
  role: "user" | "admin";
};

export type Customer = User & { gender: string; createdAt: string };

export type Product = {
  _id: string;
  name: string;
  description: string;
  photo: string;
  price: number;
  stock: number;
  category: string;
};

export type Review = {
  _id: string;
  user: { _id: string; name: string } | null;
  rating: number;
  comment: string;
  updatedAt: string;
};

export type OrderStatus = "Processing" | "Shipped" | "Delivered";

export type Order = {
  _id: string;
  // Null once the customer's account has been deleted.
  user: { name: string; email: string } | null;
  items: {
    product: string;
    name: string;
    photo: string;
    price: number;
    quantity: number;
  }[];
  shippingInfo: ShippingInfo;
  subtotal: number;
  tax: number;
  shippingCharges: number;
  discount: number;
  total: number;
  couponCode?: string;
  paymentMethod: string;
  status: OrderStatus;
  createdAt: string;
};

export type ShippingInfo = {
  address: string;
  city: string;
  state: string;
  country: string;
  pinCode: string;
};

export type Coupon = { _id: string; code: string; amount: number };

export type Stats = {
  totals: Record<"revenue" | "orders" | "users" | "products", number>;
  months: string[];
  monthly: Record<
    "orders" | "revenue" | "discount" | "users" | "products",
    number[]
  >;
  status: Partial<Record<OrderStatus, number>>;
  categories: Record<string, number>;
  gender: Record<string, number>;
  roles: Record<string, number>;
  stock: { inStock: number; outOfStock: number };
  ages: { under20: number; from20To40: number; over40: number };
  latestOrders: Omit<Order, "user">[];
};
