import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export default function CartPage() {
  const { details, totals, coupon, updateQty, removeItem, applyCoupon, removeCoupon } = useCart();
  const { user } = useAuth();
  const [code, setCode] = useState("");
  const navigate = useNavigate();

  const onApply = async () => {
    try {
      await applyCoupon(code);
      toast.success("Coupon applied");
      setCode("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid coupon");
    }
  };

  if (!user) {
    return (
      <div className="container" style={{ padding: 40 }}>
        <div className="card">
          <h2>Your cart is empty</h2>
          <p className="muted">Please <Link to="/login">sign in</Link> to see your saved cart across devices, or <Link to="/">continue shopping</Link>.</p>
        </div>
      </div>
    );
  }

  if (!details || details.length === 0) {
    return (
      <div className="container" style={{ padding: 40 }}>
        <div className="card">
          <h2>Your cart is empty</h2>
          <Link className="btn btn-primary" to="/">Start shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "1.5rem 1rem 4rem" }}>
      <h1>Shopping cart</h1>
      <div className="grid cols-2" style={{ alignItems: "start" }}>
        <div className="stack">
          {details.map((it) => (
            <div key={it.productId} className="card row" style={{ gap: 16 }}>
              <img src={it.image} alt={it.title} style={{ width: 100, height: 100, objectFit: "cover", borderRadius: 6 }} />
              <div style={{ flex: 1 }}>
                <Link to={`/products/${it.productId}`}><strong>{it.title}</strong></Link>
                <p className="muted" style={{ margin: "4px 0" }}>
                  ${it.finalPrice.toFixed(2)} each
                </p>
                <div className="row">
                  <input
                    type="number" min="1" max={it.stock} value={it.qty}
                    onChange={(e) => updateQty(it.productId, Math.max(1, +e.target.value))}
                    className="input" style={{ width: 70 }}
                  />
                  <button className="btn btn-outline" onClick={() => removeItem(it.productId)}>Remove</button>
                </div>
              </div>
              <div><strong>${it.lineTotal.toFixed(2)}</strong></div>
            </div>
          ))}
        </div>

        <aside className="card" style={{ position: "sticky", top: 80 }}>
          <h3 style={{ marginTop: 0 }}>Order summary</h3>
          <div className="row between"><span>Items</span><span>${totals.itemsPrice.toFixed(2)}</span></div>
          {totals.discountAmount > 0 && (
            <div className="row between" style={{ color: "var(--success)" }}>
              <span>Discount {coupon && `(${coupon})`}</span>
              <span>−${totals.discountAmount.toFixed(2)}</span>
            </div>
          )}
          <div className="row between"><span>Shipping</span><span>${totals.shippingPrice.toFixed(2)}</span></div>
          <div className="row between"><span>Tax (8%)</span><span>${totals.taxPrice.toFixed(2)}</span></div>
          <hr style={{ border: 0, borderTop: "1px solid var(--gray-200)" }} />
          <div className="row between" style={{ fontSize: "1.1rem", fontWeight: 700 }}>
            <span>Total</span><span>${totals.totalPrice.toFixed(2)}</span>
          </div>

          <div style={{ marginTop: 14 }}>
            {coupon ? (
              <div className="row between">
                <span className="badge badge-success">{coupon}</span>
                <button className="btn btn-outline" onClick={() => removeCoupon()}>Remove</button>
              </div>
            ) : (
              <div className="row" style={{ gap: 6 }}>
                <input className="input" placeholder="Discount code" value={code} onChange={(e) => setCode(e.target.value)} />
                <button className="btn btn-primary" onClick={onApply}>Apply</button>
              </div>
            )}
          </div>

          <button
            className="btn btn-accent btn-block"
            style={{ marginTop: 16 }}
            onClick={() => navigate("/checkout")}
          >
            Proceed to checkout →
          </button>
        </aside>
      </div>
    </div>
  );
}
