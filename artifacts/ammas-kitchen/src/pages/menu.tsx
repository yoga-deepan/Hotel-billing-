import { useState, useEffect } from "react";
import { getMenu } from "@/lib/store";
import type { MenuItem } from "@/lib/store";
import { useCart } from "@/lib/cartContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Plus } from "lucide-react";
import CartSidebar from "@/components/CartSidebar";

function VegBadge({ isVeg }: { isVeg: boolean }) {
  return (
    <span
      className={`inline-flex items-center justify-center w-4 h-4 rounded-sm border-2 ${
        isVeg ? "border-green-600" : "border-red-600"
      }`}
    >
      <span
        className={`w-2 h-2 rounded-full ${isVeg ? "bg-green-600" : "bg-red-600"}`}
      />
    </span>
  );
}

function MenuCard({ item }: { item: MenuItem }) {
  const { addToCart } = useCart();

  const handleClick = () => {
    addToCart(item);
  };

  return (
    <div
      className="bg-card rounded-xl overflow-hidden border shadow-sm hover:shadow-md transition-shadow cursor-pointer group"
      onClick={handleClick}
    >
      <div className="relative">
        <img
          src={item.image}
          alt={item.name}
          className="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              "https://via.placeholder.com/300x180/f97316/fff?text=" +
              encodeURIComponent(item.name);
          }}
        />
        <div className="absolute top-2 left-2">
          <VegBadge isVeg={item.isVeg} />
        </div>
        <div className="absolute top-2 right-2">
          <Badge variant="secondary" className="text-xs">
            {item.category}
          </Badge>
        </div>
      </div>
      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm truncate">{item.name}</h3>
            {item.description && (
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                {item.description}
              </p>
            )}
          </div>
          <div className="shrink-0 text-right">
            <p className="font-bold text-orange-600">₹{item.price}</p>
          </div>
        </div>
        <Button
          size="sm"
          className="w-full mt-3 bg-orange-500 hover:bg-orange-600 gap-1 text-xs"
          onClick={(e) => {
            e.stopPropagation();
            addToCart(item);
          }}
        >
          <Plus className="h-3 w-3" />
          Add
        </Button>
      </div>
    </div>
  );
}

export default function MenuPage() {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "veg" | "nonveg">("all");

  useEffect(() => {
    setMenu(getMenu().filter((m) => m.available));

    const handleStorage = () => {
      setMenu(getMenu().filter((m) => m.available));
    };
    window.addEventListener("storage", handleStorage);
    window.addEventListener("menu-updated", handleStorage);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("menu-updated", handleStorage);
    };
  }, []);

  const filtered = menu.filter((item) => {
    const matchesSearch = item.name
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesFilter =
      filter === "all" ||
      (filter === "veg" && item.isVeg) ||
      (filter === "nonveg" && !item.isVeg);
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="flex flex-1 overflow-hidden">
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-orange-700">Our Menu</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Click on any item to add it to your order
          </p>
        </div>

        <div className="flex gap-3 mb-6 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search dishes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex gap-2">
            {(["all", "veg", "nonveg"] as const).map((f) => (
              <Button
                key={f}
                variant={filter === f ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter(f)}
                className={
                  filter === f ? "bg-orange-500 hover:bg-orange-600" : ""
                }
              >
                {f === "all" ? "All" : f === "veg" ? "🟢 Veg" : "🔴 Non-Veg"}
              </Button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <p className="text-lg">No items found</p>
            <p className="text-sm mt-1">Try a different search or filter</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map((item) => (
              <MenuCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>

      <CartSidebar />
    </div>
  );
}
