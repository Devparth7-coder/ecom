import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    api.get("/admin/stats").then((r) => setStats(r.data)).catch(() => {});
  }, []);

  if (!stats) return <div className="container" style={{ padding: 40 }}>Loading…</div>;

  return (
    <div className="container" style={{ padding: "1.5rem 1rem 4rem" }}>
      <h1>Admin dashboard</h1>

      <div className="grid cols-3" style={{ marginBottom: "1.5rem" }}>
        <Stat label="Total revenue" value={`$${stats.totalRevenue.toFixed(2)}`} />
        <Stat label="Orders" value={stats.orderCount} />
        <Stat label="Customers" value={stats.userCount} />
        <Stat label="Active products" value={stats.productCount} />
        <Stat label="Low stock" value={stats.lowStock.length} warn={stats.lowStock.length > 0} />
        <Stat label="Conversion" value="—" />
      </div>

      <div className="grid cols-2" style={{ alignItems: "start" }}>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Recent orders</h3>
          <table>
            <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              {stats.recentOrders.map((o) => (
                <tr key={o._id}>
                  <td><Link to={`/admin/orders`}>{o.orderNumber}</Link></td>
                  <td>{o.user?.name || "—"}</td>
                  <td>${o.totalPrice.toFixed(2)}</td>
                  <td><span className="badge">{o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Low stock alerts</h3>
          {stats.lowStock.length === 0 ? (
            <p className="muted">All products are well-stocked ✅</p>
          ) : (
            <table>
              <thead><tr><th>Product</th><th>Stock</th></tr></thead>
              <tbody>
                {stats.lowStock.map((p) => (
                  <tr key={p._id}>
                    <td>{p.title}</td>
                    <td><span className="badge badge-danger">{p.stock}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="row" style={{ marginTop: 24, gap: 8 }}>
        <Link to="/admin/products" className="btn btn-primary">Manage products</Link>
        <Link to="/admin/orders" className="btn btn-outline">Manage orders</Link>
      </div>
    </div>
  );
}

function Stat({ label, value, warn }) {
  return (
    <div className="card">
      <div className="muted" style={{ fontSize: "0.85rem" }}>{label}</div>
      <div style={{ fontSize: "1.7rem", fontWeight: 700, color: warn ? "var(--danger)" : "var(--gray-800)" }}>
        {value}
      </div>
    </div>
  );
}
