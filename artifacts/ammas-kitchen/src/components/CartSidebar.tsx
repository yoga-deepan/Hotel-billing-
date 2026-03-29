import { useState } from "react";
import { useCart } from "@/lib/cartContext";
import { calculateBill, saveOrder, generateId } from "@/lib/store";
import type { Order } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Trash2, Plus, Minus, X, ShoppingCart, Printer } from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useRef } from "react";

function PrintBillModal({
  open,
  onClose,
  order,
}: {
  open: boolean;
  onClose: () => void;
  order: Order | null;
}) {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    if (!printRef.current) return;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<html><head><title>Bill - Amma's Kitchen</title>
      <style>
        body { font-family: 'Courier New', monospace; font-size: 12px; padding: 20px; max-width: 300px; margin: 0 auto; }
        .center { text-align: center; }
        .separator { border-top: 1px dashed #000; margin: 8px 0; }
        .row { display: flex; justify-content: space-between; }
        .bold { font-weight: bold; }
        h2 { margin: 4px 0; }
        p { margin: 2px 0; }
      </style>
    </head><body>`);
    w.document.write(printRef.current.innerHTML);
    w.document.write("</body></html>");
    w.document.close();
    w.print();
  };

  if (!order) return null;

  const date = new Date(order.timestamp);
  const dateStr = date.toLocaleString("en-IN");

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Print Bill</DialogTitle>
        </DialogHeader>
        <div
          ref={printRef}
          className="font-mono text-xs border rounded p-4 bg-white text-black"
        >
          <div className="text-center">
            <h2 className="text-base font-bold">AMMA'S KITCHEN</h2>
            <p>Authentic South Indian Food</p>
            <p>GST No: 33AAAAA0000A1Z5</p>
            <div className="border-t border-dashed my-2" />
            <p>{dateStr}</p>
            <p>Bill No: #{order.id.slice(-6).toUpperCase()}</p>
            <div className="border-t border-dashed my-2" />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between font-bold text-[10px]">
              <span>ITEM</span>
              <span>QTY</span>
              <span>PRICE</span>
              <span>AMT</span>
            </div>
            <div className="border-t border-dashed my-1" />
            {order.items.map((ci) => (
              <div key={ci.menuItem.id} className="flex justify-between">
                <span className="flex-1 truncate">{ci.menuItem.name}</span>
                <span className="w-6 text-center">{ci.quantity}</span>
                <span className="w-12 text-right">₹{ci.menuItem.price}</span>
                <span className="w-14 text-right">₹{(ci.menuItem.price * ci.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div className="border-t border-dashed my-1" />
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>₹{order.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>CGST @ 2.5%</span>
              <span>₹{order.cgst.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>SGST @ 2.5%</span>
              <span>₹{order.sgst.toFixed(2)}</span>
            </div>
            <div className="border-t border-dashed my-1" />
            <div className="flex justify-between font-bold text-sm">
              <span>GRAND TOTAL</span>
              <span>₹{order.total.toFixed(2)}</span>
            </div>
            <div className="border-t border-dashed my-2" />
            <div className="text-center">
              <p>Thank you! Visit Again!</p>
              <p>🙏 Nandri</p>
            </div>
          </div>
        </div>
        <Button onClick={handlePrint} className="w-full gap-2">
          <Printer className="h-4 w-4" />
          Print Receipt
        </Button>
      </DialogContent>
    </Dialog>
  );
}

function QRPayModal({
  open,
  onClose,
  total,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  total: number;
  onConfirm: (order: Order) => void;
}) {
  const { cart, clearCart } = useCart();
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [savedOrder, setSavedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!open) return;
    const upiId = "ammas.kitchen@upi";
    const upiString = `upi://pay?pa=${upiId}&pn=Amma's Kitchen&am=${total.toFixed(2)}&cu=INR&tn=Food Order`;
    QRCode.toDataURL(upiString, { width: 200, margin: 2 })
      .then(setQrDataUrl)
      .catch(console.error);
    setConfirmed(false);
    setSavedOrder(null);
  }, [open, total]);

  const handleConfirm = () => {
    const { subtotal, cgst, sgst, total: tot } = calculateBill(cart);
    const order: Order = {
      id: generateId(),
      items: cart.map((ci) => ({ ...ci })),
      subtotal,
      cgst,
      sgst,
      total: tot,
      date: new Date().toISOString().split("T")[0],
      timestamp: Date.now(),
    };
    saveOrder(order);
    setSavedOrder(order);
    setConfirmed(true);
    clearCart();
    onConfirm(order);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>
            {confirmed ? "Payment Confirmed! ✅" : "Scan to Pay"}
          </DialogTitle>
        </DialogHeader>
        {!confirmed ? (
          <div className="flex flex-col items-center gap-4">
            <p className="text-sm text-muted-foreground">
              Scan QR with any UPI app
            </p>
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="UPI QR Code"
                className="rounded-lg border p-2"
                width={200}
                height={200}
              />
            ) : (
              <div className="w-[200px] h-[200px] flex items-center justify-center border rounded-lg">
                <span className="text-muted-foreground text-sm">Generating QR...</span>
              </div>
            )}
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Amount</p>
              <p className="text-2xl font-bold text-green-600">₹{total.toFixed(2)}</p>
              <p className="text-xs text-muted-foreground mt-1">ammas.kitchen@upi</p>
            </div>
            <Button onClick={handleConfirm} className="w-full bg-green-600 hover:bg-green-700">
              Confirm Payment
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="text-6xl">🎉</div>
            <p className="text-lg font-semibold text-green-600">
              ₹{savedOrder?.total.toFixed(2)} Paid
            </p>
            <p className="text-sm text-muted-foreground text-center">
              Order saved to history. Thank you!
            </p>
            <Button variant="outline" onClick={onClose} className="w-full">
              Close
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function CartSidebar() {
  const { cart, removeFromCart, updateQty, clearCart } = useCart();
  const [showQR, setShowQR] = useState(false);
  const [showPrint, setShowPrint] = useState(false);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);

  const { subtotal, cgst, sgst, total } = calculateBill(cart);

  const handlePayConfirm = (order: Order) => {
    setLastOrder(order);
    setTimeout(() => {
      setShowQR(false);
      setShowPrint(true);
    }, 1500);
  };

  return (
    <>
      <div className="flex flex-col h-full bg-card border-l w-80 shrink-0">
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-orange-500" />
            <h2 className="font-semibold text-sm">Live Bill</h2>
          </div>
          {cart.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearCart}
              className="text-destructive text-xs gap-1"
            >
              <Trash2 className="h-3 w-3" />
              Clear
            </Button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-6">
              <ShoppingCart className="h-12 w-12 text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground">Cart is empty</p>
              <p className="text-xs text-muted-foreground mt-1">
                Click any dish to add it
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {cart.map((ci) => (
                <div key={ci.menuItem.id} className="p-3 flex items-center gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{ci.menuItem.name}</p>
                    <p className="text-xs text-muted-foreground">
                      ₹{ci.menuItem.price} × {ci.quantity} ={" "}
                      <span className="font-medium text-foreground">
                        ₹{(ci.menuItem.price * ci.quantity).toFixed(2)}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => updateQty(ci.menuItem.id, -1)}
                      className="h-6 w-6 rounded-full border flex items-center justify-center hover:bg-muted text-sm"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-5 text-center text-sm font-medium">
                      {ci.quantity}
                    </span>
                    <button
                      onClick={() => updateQty(ci.menuItem.id, 1)}
                      className="h-6 w-6 rounded-full border flex items-center justify-center hover:bg-muted text-sm"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => removeFromCart(ci.menuItem.id)}
                      className="h-6 w-6 rounded-full flex items-center justify-center hover:bg-destructive/10 text-destructive ml-1"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t p-4 space-y-2">
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground text-xs">
                <span>CGST @ 2.5%</span>
                <span>₹{cgst.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground text-xs">
                <span>SGST @ 2.5%</span>
                <span>₹{sgst.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-base border-t pt-2 mt-2">
                <span>Grand Total</span>
                <span className="text-orange-600">₹{total.toFixed(2)}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 gap-1 text-xs"
                onClick={() => setShowPrint(true)}
              >
                <Printer className="h-3 w-3" />
                Print
              </Button>
              <Button
                size="sm"
                className="flex-1 bg-orange-500 hover:bg-orange-600 gap-1 text-xs"
                onClick={() => setShowQR(true)}
              >
                Pay Now
              </Button>
            </div>
          </div>
        )}
      </div>

      <QRPayModal
        open={showQR}
        onClose={() => setShowQR(false)}
        total={total}
        onConfirm={handlePayConfirm}
      />

      <PrintBillModal
        open={showPrint}
        onClose={() => setShowPrint(false)}
        order={lastOrder ?? {
          id: generateId(),
          items: cart,
          subtotal,
          cgst,
          sgst,
          total,
          date: new Date().toISOString().split("T")[0],
          timestamp: Date.now(),
        }}
      />
    </>
  );
}
