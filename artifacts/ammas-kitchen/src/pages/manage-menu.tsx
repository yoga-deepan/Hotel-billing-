import { useState, useEffect } from "react";
import { getMenu, saveMenu, generateId } from "@/lib/store";
import type { MenuItem } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Pencil, Trash2, Plus } from "lucide-react";

const EMPTY_FORM: Omit<MenuItem, "id"> = {
  name: "",
  price: 0,
  category: "Breakfast",
  isVeg: true,
  image: "",
  available: true,
  description: "",
};

function ItemForm({
  initial,
  onSave,
  onClose,
}: {
  initial?: MenuItem;
  onSave: (data: Omit<MenuItem, "id">) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<Omit<MenuItem, "id">>(
    initial
      ? { ...initial }
      : { ...EMPTY_FORM }
  );

  const handleChange = (field: keyof typeof form, value: string | number | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.price) return;
    onSave(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <Label>Item Name *</Label>
          <Input
            value={form.name}
            onChange={(e) => handleChange("name", e.target.value)}
            placeholder="e.g., Masala Dosai"
            required
          />
        </div>
        <div>
          <Label>Price (₹) *</Label>
          <Input
            type="number"
            value={form.price}
            onChange={(e) => handleChange("price", Number(e.target.value))}
            placeholder="0"
            min={0}
            required
          />
        </div>
        <div>
          <Label>Category</Label>
          <Input
            value={form.category}
            onChange={(e) => handleChange("category", e.target.value)}
            placeholder="Breakfast"
          />
        </div>
        <div className="col-span-2">
          <Label>Image URL</Label>
          <Input
            value={form.image}
            onChange={(e) => handleChange("image", e.target.value)}
            placeholder="https://..."
          />
        </div>
        <div className="col-span-2">
          <Label>Description</Label>
          <Input
            value={form.description ?? ""}
            onChange={(e) => handleChange("description", e.target.value)}
            placeholder="Short description..."
          />
        </div>
        <div className="flex items-center gap-3">
          <Switch
            checked={form.isVeg}
            onCheckedChange={(v) => handleChange("isVeg", v)}
          />
          <Label>{form.isVeg ? "🟢 Vegetarian" : "🔴 Non-Vegetarian"}</Label>
        </div>
        <div className="flex items-center gap-3">
          <Switch
            checked={form.available}
            onCheckedChange={(v) => handleChange("available", v)}
          />
          <Label>{form.available ? "Available" : "Unavailable"}</Label>
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" className="bg-orange-500 hover:bg-orange-600">
          {initial ? "Update Item" : "Add Item"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function ManageMenuPage() {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const loadMenu = () => setMenu(getMenu());

  useEffect(() => {
    loadMenu();
  }, []);

  const persist = (updated: MenuItem[]) => {
    saveMenu(updated);
    setMenu(updated);
    window.dispatchEvent(new Event("menu-updated"));
  };

  const handleAdd = (data: Omit<MenuItem, "id">) => {
    const updated = [...menu, { ...data, id: generateId() }];
    persist(updated);
    setShowAdd(false);
  };

  const handleEdit = (data: Omit<MenuItem, "id">) => {
    if (!editItem) return;
    const updated = menu.map((m) =>
      m.id === editItem.id ? { ...data, id: editItem.id } : m
    );
    persist(updated);
    setEditItem(null);
  };

  const handleDelete = (id: string) => {
    persist(menu.filter((m) => m.id !== id));
    setDeleteId(null);
  };

  const toggleAvailable = (id: string) => {
    const updated = menu.map((m) =>
      m.id === id ? { ...m, available: !m.available } : m
    );
    persist(updated);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-orange-700">Manage Menu</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Add, edit, or remove menu items
            </p>
          </div>
          <Button
            onClick={() => setShowAdd(true)}
            className="bg-orange-500 hover:bg-orange-600 gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Item
          </Button>
        </div>

        <div className="space-y-2">
          {menu.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-4 p-4 bg-card rounded-xl border shadow-sm"
            >
              <img
                src={item.image}
                alt={item.name}
                className="w-14 h-14 rounded-lg object-cover shrink-0"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "https://via.placeholder.com/56x56/f97316/fff?text=" +
                    encodeURIComponent(item.name.charAt(0));
                }}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-sm">{item.name}</h3>
                  <span
                    className={`inline-flex items-center justify-center w-3.5 h-3.5 rounded-sm border-2 shrink-0 ${
                      item.isVeg ? "border-green-600" : "border-red-600"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        item.isVeg ? "bg-green-600" : "bg-red-600"
                      }`}
                    />
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-orange-600 font-medium text-sm">
                    ₹{item.price}
                  </span>
                  <Badge variant="secondary" className="text-xs">
                    {item.category}
                  </Badge>
                  {!item.available && (
                    <Badge variant="destructive" className="text-xs">
                      Unavailable
                    </Badge>
                  )}
                </div>
                {item.description && (
                  <p className="text-xs text-muted-foreground truncate mt-0.5">
                    {item.description}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={item.available}
                    onCheckedChange={() => toggleAvailable(item.id)}
                    className="scale-75"
                  />
                  <span className="text-xs text-muted-foreground hidden sm:inline">
                    {item.available ? "On" : "Off"}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setEditItem(item)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive"
                  onClick={() => setDeleteId(item.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Item</DialogTitle>
          </DialogHeader>
          <ItemForm onSave={handleAdd} onClose={() => setShowAdd(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={!!editItem} onOpenChange={() => setEditItem(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Item</DialogTitle>
          </DialogHeader>
          {editItem && (
            <ItemForm
              initial={editItem}
              onSave={handleEdit}
              onClose={() => setEditItem(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Item?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            This will permanently remove the item from the menu.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteId && handleDelete(deleteId)}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
