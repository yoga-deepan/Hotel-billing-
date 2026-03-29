import { Switch, Route, Router as WouterRouter, Link, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import MenuPage from "@/pages/menu";
import ManageMenuPage from "@/pages/manage-menu";
import SalesReportPage from "@/pages/sales-report";
import { CartProvider, useCart } from "@/lib/cartContext";
import { UtensilsCrossed, Settings, BarChart3, ShoppingCart } from "lucide-react";

const queryClient = new QueryClient();

function NavLink({
  href,
  children,
  icon: Icon,
}: {
  href: string;
  children: React.ReactNode;
  icon: React.ComponentType<{ className?: string }>;
}) {
  const [location] = useLocation();
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const isActive = location === href || (href === "/" && location === "");

  return (
    <Link
      href={href}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
        isActive
          ? "bg-orange-500 text-white"
          : "text-muted-foreground hover:text-foreground hover:bg-muted"
      }`}
    >
      <Icon className="h-4 w-4" />
      {children}
    </Link>
  );
}

function CartBadge() {
  const { totalItems } = useCart();
  if (!totalItems) return null;
  return (
    <span className="ml-1 inline-flex items-center justify-center w-5 h-5 rounded-full bg-orange-500 text-white text-xs font-bold">
      {totalItems}
    </span>
  );
}

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <header className="border-b bg-card px-6 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold text-lg">
            A
          </div>
          <div>
            <h1 className="font-bold text-orange-700 leading-tight">Amma's Kitchen</h1>
            <p className="text-xs text-muted-foreground">Authentic South Indian Food</p>
          </div>
        </div>
        <nav className="flex items-center gap-1">
          <NavLink href="/" icon={UtensilsCrossed}>
            Menu{" "}
          </NavLink>
          <NavLink href="/manage" icon={Settings}>
            Manage Menu
          </NavLink>
          <NavLink href="/sales" icon={BarChart3}>
            Sales Report
          </NavLink>
        </nav>
      </header>
      <main className="flex flex-1 overflow-hidden">{children}</main>
    </div>
  );
}

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={MenuPage} />
        <Route path="/manage" component={ManageMenuPage} />
        <Route path="/sales" component={SalesReportPage} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <CartProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </CartProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
