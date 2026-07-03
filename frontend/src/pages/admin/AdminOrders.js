import React, { useEffect, useState } from "react";
import api from "../services/api";
import toast from "react-hot-toast";

const STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const load = () => api.get("/orders").then((r) => setOrders(r.data));
  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      toast.success("Status updated");
      load();
    } catch (err) {
      toast.error("Update failed");
    }
  };

  return (
    <div className="container" style={{ padding: "1.5rem 1rem 4rem" }}>
      <h1>Manage orders</h1>
      <table className="card">
        <thead><tr><th>Order #</th><th>Customer</th><th>Date</th><th>Total</th><th>Paid</th><th>Status</th></tr></thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o._id}>
              <td>{o.orderNumber}</td>
              <td>{o.user?.name} <br /><span className="muted" style={{ fontSize: "0.8rem" }}>{o.user?.email}</span></td>
              <td>{new Date(o.createdAt).toLocaleDateString()}</td>
              <td>${o.totalPrice.toFixed(2)}</td>
              <td>{o.isPaid ? "✅" : "⏳"}</td>
              <td>
                <select className="select" value={o.status} onChange={(e) => updateStatus(o._id, e.target.value)}>
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
