import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { count } = useCart();
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  const submitSearch = (e) => {
    e.preventDefault();
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <header style={styles.header}>
      <div className="container row between" style={{ height: 64 }}>
        <Link to="/" style={styles.brand}>
          <span style={styles.logoDot} /> ShopWave
        </Link>

        <form onSubmit={submitSearch} style={styles.search}>
          <input
            className="input"
            placeholder="Search products, brands…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            style={{ borderRadius: "6px 0 0 6px" }}
          />
          <button type="submit" className="btn btn-primary" style={{ borderRadius: "0 6px 6px 0" }}>
            🔍
          </button>
        </form>

        <nav style={styles.nav}>
          <Link to="/cart" style={styles.link}>
            🛒 Cart <span className="badge" style={styles.badge}>{count}</span>
          </Link>
          {user ? (
            <>
              <Link to="/orders" style={styles.link}>My Orders</Link>
              {isAdmin && <Link to="/admin" style={styles.link}>Admin</Link>}
              <span style={styles.user}>{user.name}</span>
              <button className="btn btn-outline" onClick={() => { logout(); navigate("/"); }}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={styles.link}>Login</Link>
              <Link to="/register" className="btn btn-primary">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

const styles = {
  header: {
    background: "white",
    borderBottom: "1px solid var(--gray-200)",
    position: "sticky",
    top: 0,
    zIndex: 50,
  },
  brand: {
    fontWeight: 800,
    fontSize: "1.35rem",
    color: "var(--primary)",
    display: "flex",
    alignItems: "center",
    gap: "0.4rem",
  },
  logoDot: {
    width: 14, height: 14, borderRadius: "50%",
    background: "var(--accent)", display: "inline-block",
  },
  search: { display: "flex", flex: 1, maxWidth: 560, margin: "0 1.5rem" },
  nav: { display: "flex", alignItems: "center", gap: "0.9rem" },
  link: { fontWeight: 600, color: "var(--gray-800)" },
  badge: { background: "var(--accent)", marginLeft: 4 },
  user: { fontSize: "0.9rem", color: "var(--gray-600)" },
};
