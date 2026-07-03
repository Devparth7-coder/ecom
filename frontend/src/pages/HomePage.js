import React, { useEffect, useState } from "react";
import api from "../services/api";
import ProductCard from "../components/ProductCard";

export default function HomePage() {
  const [top, setTop] = useState([]);
  const [latest, setLatest] = useState([]);

  useEffect(() => {
    api.get("/products/top").then((r) => setTop(r.data)).catch(() => {});
    api.get("/products?limit=8&sort=-createdAt").then((r) => setLatest(r.data.items)).catch(() => {});
  }, []);

  return (
    <div className="container" style={{ padding: "1.5rem 1rem 4rem" }}>
      <section className="card" style={{ ...hero, background: "linear-gradient(120deg, #0b3d91 0%, #1e63d1 100%)", color: "white" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "2.2rem" }}>Everything you love, delivered</h1>
          <p style={{ marginTop: 8, opacity: 0.9 }}>
            Millions of products. Fast shipping. Secure payments with Stripe.
          </p>
          <a href="#browse" className="btn btn-accent" style={{ marginTop: 12 }}>Browse catalog</a>
        </div>
      </section>

      <section id="browse" style={{ marginTop: "2rem" }}>
        <h2>🔥 Top rated</h2>
        <div className="grid products">
          {top.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      </section>

      <section style={{ marginTop: "2rem" }}>
        <h2>🆕 New arrivals</h2>
        <div className="grid products">
          {latest.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      </section>
    </div>
  );
}

const hero = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "3rem 2rem",
  marginBottom: "1.5rem",
};
