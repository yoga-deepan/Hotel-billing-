import { useState, useEffect } from "react";
import { getOrders } from "@/lib/store";
import type { Order } from "@/lib/store";

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

interface MonthStats {
  revenue: number;
  orders: number;
  avgOrder: number;
  itemsSold: number;
  topItems: { name: string; qty: number }[];
}

function computeStats(orders: Order[], year: number, month: number): MonthStats {
  const filtered = orders.filter((o) => {
    const d = new Date(o.timestamp);
    return d.getFullYear() === year && d.getMonth() === month;
  });

  const revenue = filtered.reduce((s, o) => s + o.total, 0);
  const itemsSold = filtered.reduce(
    (s, o) => s + o.items.reduce((ss, ci) => ss + ci.quantity, 0),
    0
  );
  const avgOrder = filtered.length ? revenue / filtered.length : 0;

  const itemMap: Record<string, number> = {};
  filtered.forEach((o) => {
    o.items.forEach((ci) => {
      itemMap[ci.menuItem.name] =
        (itemMap[ci.menuItem.name] ?? 0) + ci.quantity;
    });
  });

  const topItems = Object.entries(itemMap)
    .map(([name, qty]) => ({ name, qty }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  return {
    revenue,
    orders: filtered.length,
    avgOrder,
    itemsSold,
    topItems,
  };
}

function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="bg-card border rounded-xl p-4 shadow-sm">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
      {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
    </div>
  );
}

function BarChart({ items }: { items: { name: string; qty: number }[] }) {
  const max = Math.max(...items.map((i) => i.qty), 1);

  if (items.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
        No data for this month
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={item.name} className="flex items-center gap-3">
          <span className="text-sm w-28 truncate shrink-0">{item.name}</span>
          <div className="flex-1 bg-muted rounded-full h-5 overflow-hidden">
            <div
              className="h-full bg-orange-400 rounded-full transition-all duration-500 flex items-center justify-end pr-2"
              style={{ width: `${(item.qty / max) * 100}%` }}
            >
              <span className="text-xs font-medium text-white">{item.qty}</span>
            </div>
          </div>
          <span className="text-xs text-muted-foreground w-12 text-right">
            {item.qty} sold
          </span>
        </div>
      ))}
    </div>
  );
}

export default function SalesReportPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const now = new Date();
  const [year] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());

  useEffect(() => {
    setOrders(getOrders());
  }, []);

  const stats = computeStats(orders, year, month);

  const monthOrders = orders
    .filter((o) => {
      const d = new Date(o.timestamp);
      return d.getFullYear() === year && d.getMonth() === month;
    })
    .sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-orange-700">Sales Report</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {year} — monthly overview
          </p>
        </div>

        <div className="flex gap-1 flex-wrap mb-6">
          {MONTHS.map((m, i) => (
            <button
              key={m}
              onClick={() => setMonth(i)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                month === i
                  ? "bg-orange-500 text-white"
                  : "bg-card border hover:bg-muted text-foreground"
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard
            label="Revenue"
            value={`₹${stats.revenue.toFixed(2)}`}
            sub="incl. GST"
          />
          <StatCard
            label="Orders"
            value={String(stats.orders)}
            sub="this month"
          />
          <StatCard
            label="Avg Order"
            value={stats.orders ? `₹${stats.avgOrder.toFixed(2)}` : "—"}
            sub="per order"
          />
          <StatCard
            label="Items Sold"
            value={String(stats.itemsSold)}
            sub="total qty"
          />
        </div>

        <div className="bg-card border rounded-xl p-5 mb-6 shadow-sm">
          <h2 className="font-semibold mb-4">Top Selling Items</h2>
          <BarChart items={stats.topItems} />
        </div>

        <div className="bg-card border rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 border-b">
            <h2 className="font-semibold">Order History — {MONTHS[month]} {year}</h2>
          </div>
          {monthOrders.length === 0 ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground text-sm">
              No orders this month
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/30">
                    <th className="text-left p-3 font-medium">Order ID</th>
                    <th className="text-left p-3 font-medium">Date & Time</th>
                    <th className="text-left p-3 font-medium">Items</th>
                    <th className="text-right p-3 font-medium">Subtotal</th>
                    <th className="text-right p-3 font-medium">GST</th>
                    <th className="text-right p-3 font-medium">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {monthOrders.map((order) => (
                    <tr key={order.id} className="border-b hover:bg-muted/20">
                      <td className="p-3 font-mono text-xs text-muted-foreground">
                        #{order.id.slice(-6).toUpperCase()}
                      </td>
                      <td className="p-3 text-xs">
                        {new Date(order.timestamp).toLocaleString("en-IN")}
                      </td>
                      <td className="p-3 text-xs max-w-48">
                        <span className="line-clamp-2">
                          {order.items
                            .map((ci) => `${ci.menuItem.name} ×${ci.quantity}`)
                            .join(", ")}
                        </span>
                      </td>
                      <td className="p-3 text-right">₹{order.subtotal.toFixed(2)}</td>
                      <td className="p-3 text-right text-muted-foreground text-xs">
                        ₹{(order.cgst + order.sgst).toFixed(2)}
                      </td>
                      <td className="p-3 text-right font-semibold text-orange-600">
                        ₹{order.total.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t bg-muted/20 font-semibold">
                    <td colSpan={3} className="p-3 text-sm">
                      Total ({monthOrders.length} orders)
                    </td>
                    <td className="p-3 text-right">
                      ₹{monthOrders.reduce((s, o) => s + o.subtotal, 0).toFixed(2)}
                    </td>
                    <td className="p-3 text-right text-xs text-muted-foreground">
                      ₹{monthOrders
                        .reduce((s, o) => s + o.cgst + o.sgst, 0)
                        .toFixed(2)}
                    </td>
                    <td className="p-3 text-right text-orange-600">
                      ₹{monthOrders.reduce((s, o) => s + o.total, 0).toFixed(2)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
