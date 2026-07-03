import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";

export default function OrderDetailPage() {
  const { id } = useParams();
  const [o, setO] = useState(null);
  useEffect(() => {
    api.get(`/orders/${id}`).then((r) => setO(r.data)).catch(() => {});
  }, [id]);

  if (!o) return <div className="container" style={{ padding: 40 }}>Loading…</div>;

  return (
    <div className="container" style={{ padding: "1.5rem 1rem 4rem" }}>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Order {o.orderNumber}</h2>
        <p className="muted">Placed on {new Date(o.createdAt).toLocaleString()}</p>
        <p>
          Status: <span className="badge badge-warn">{o.status}</span>{" "}
          {o.isPaid && <span className="badge badge-success">Paid</span>}
        </p>

        <h3>Items</h3>
        <table>
          <thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr></thead>
          <tbody>
            {o.items.map((it) => (
              <tr key={it._id}>
                <td><div className="row"><img src={it.image} alt="" style={{ width: 40, height: 40, objectFit: "cover", borderRadius: 4 }} />{it.title}</div></td>
                <td>{it.qty}</td>
                <td>${it.price.toFixed(2)}</td>
                <td>${(it.price * it.qty).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ marginTop: 16, maxWidth: 320, marginLeft: "auto" }}>
          <p className="row between"><span>Items</span><span>${o.itemsPrice.toFixed(2)}</span></p>
          {o.discountAmount > 0 && <p className="row between" style={{ color: "var(--success)" }}><span>Discount {o.discountCode && `(${o.discountCode})`}</span><span>−${o.discountAmount.toFixed(2)}</span></p>}
          <p className="row between"><span>Shipping</span><span>${o.shippingPrice.toFixed(2)}</span></p>
          <p className="row between"><span>Tax</span><span>${o.taxPrice.toFixed(2)}</span></p>
          <hr style={{ border: 0, borderTop: "1px solid var(--gray-200)" }} />
          <p className="row between" style={{ fontSize: "1.1rem", fontWeight: 700 }}><span>Total</span><span>${o.totalPrice.toFixed(2)}</span></p>
        </div>

        <h3 style={{ marginTop: 24 }}>Shipping to</h3>
        <p className="muted">
          {o.shippingAddress.fullName}<br />
          {o.shippingAddress.street}<br />
          {o.shippingAddress.city}, {o.shippingAddress.state} {o.shippingAddress.zip}<br />
          {o.shippingAddress.country}
        </p>
      </div>
    </div>
  );
}
