export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
  isVeg: boolean;
  image: string;
  available: boolean;
  description?: string;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  subtotal: number;
  cgst: number;
  sgst: number;
  total: number;
  date: string;
  timestamp: number;
}

const DEFAULT_MENU: MenuItem[] = [
  {
    id: "1",
    name: "Idly",
    price: 40,
    category: "Breakfast",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1630383249896-424e482df921?w=400&h=300&fit=crop",
    available: true,
    description: "Soft steamed rice cakes served with sambar & chutney",
  },
  {
    id: "2",
    name: "Puttu",
    price: 50,
    category: "Breakfast",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=400&h=300&fit=crop",
    available: true,
    description: "Steamed rice flour cylinders served with kadala curry",
  },
  {
    id: "3",
    name: "Poori",
    price: 55,
    category: "Breakfast",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=400&h=300&fit=crop",
    available: true,
    description: "Fluffy deep-fried bread served with potato masala",
  },
  {
    id: "4",
    name: "Filter Coffee",
    price: 25,
    category: "Beverages",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=400&h=300&fit=crop",
    available: true,
    description: "Traditional South Indian decoction coffee with milk",
  },
  {
    id: "5",
    name: "Dosai",
    price: 60,
    category: "Breakfast",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&h=300&fit=crop",
    available: true,
    description: "Crispy golden fermented rice & lentil crepe",
  },
  {
    id: "6",
    name: "Vada",
    price: 35,
    category: "Snacks",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1630383249896-424e482df921?w=400&h=300&fit=crop&sat=-100",
    available: true,
    description: "Crispy fried lentil doughnuts served with sambar & chutney",
  },
  {
    id: "7",
    name: "Pazhampori",
    price: 30,
    category: "Snacks",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400&h=300&fit=crop",
    available: true,
    description: "Kerala-style ripe banana fritters, golden & sweet",
  },
];

export function getMenu(): MenuItem[] {
  const stored = localStorage.getItem("ammas_menu");
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return DEFAULT_MENU;
    }
  }
  localStorage.setItem("ammas_menu", JSON.stringify(DEFAULT_MENU));
  return DEFAULT_MENU;
}

export function saveMenu(menu: MenuItem[]) {
  localStorage.setItem("ammas_menu", JSON.stringify(menu));
}

export function getOrders(): Order[] {
  const stored = localStorage.getItem("ammas_orders");
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return [];
    }
  }
  return [];
}

export function saveOrder(order: Order) {
  const orders = getOrders();
  orders.push(order);
  localStorage.setItem("ammas_orders", JSON.stringify(orders));
}

export function calculateBill(items: CartItem[]) {
  const subtotal = items.reduce(
    (sum, ci) => sum + ci.menuItem.price * ci.quantity,
    0
  );
  const cgst = subtotal * 0.025;
  const sgst = subtotal * 0.025;
  const total = subtotal + cgst + sgst;
  return { subtotal, cgst, sgst, total };
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}
