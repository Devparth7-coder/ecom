import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function OrderListPage() {
  const [orders, setOrders] = useState([]);
  useEffect(() => {
    api.get("/orders/mine").then((r) => setOrders(r.data)).catch(() => {});
  }, []);

  return (
    <div className="container" style={{ padding: "1.5rem 1rem 4rem" }}>
      <h1>My orders</h1>
      {orders.length === 0 ? (
        <p className="muted">No orders yet.</p>
      ) : (
        <table className="card">
          <thead>
            <tr><th>Order #</th><th>Date</th><th>Total</th><th>Status</th><th>Paid</th><th></th></tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id}>
                <td>{o.orderNumber}</td>
                <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                <td>${o.totalPrice.toFixed(2)}</td>
                <td>
                  <span className={"badge " + (
                    o.status === "delivered" ? "badge-success" :
                    o.status === "cancelled" ? "badge-danger" : "badge-warn"
                  )}>{o.status}</span>
                </td>
                <td>{o.isPaid ? "✅" : "⏳"}</td>
                <td><Link to={`/orders/${o._id}`} className="btn btn-outline" style={{ padding: "0.2rem 0.6rem" }}>View</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
