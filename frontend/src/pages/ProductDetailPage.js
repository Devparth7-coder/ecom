import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";
import { useCart } from "../context/CartContext";
import toast from "react-hot-toast";

export default function ProductDetailPage() {
  const { id } = useParams();
  const [p, setP] = useState(null);
  const [qty, setQty] = useState(1);
  const [review, setReview] = useState({ rating: 5, comment: "" });
  const { addItem } = useCart();
  const { user } = JSON.parse(localStorage.getItem("user") || "null") || {};

  useEffect(() => {
    api.get(`/products/${id}`).then((r) => setP(r.data)).catch(() => toast.error("Not found"));
  }, [id]);

  if (!p) return <div className="container" style={{ padding: 40 }}>Loading…</div>;

  const finalPrice = p.finalPrice ?? p.price * (1 - (p.discountPercent || 0) / 100);
  const onAdd = async () => {
    try {
      await addItem(p._id, qty);
      toast.success("Added to cart");
    } catch (err) {
      toast.error(err.response?.data?.message || "Error");
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/products/${id}/reviews`, review);
      const { data } = await api.get(`/products/${id}`);
      setP(data);
      setReview({ rating: 5, comment: "" });
      toast.success("Review posted");
    } catch (err) {
      toast.error(err.response?.data?.message || "Error");
    }
  };

  return (
    <div className="container" style={{ padding: "1.5rem 1rem 4rem" }}>
      <div className="grid cols-2" style={{ alignItems: "start" }}>
        <div className="card">
          <img src={p.images?.[0]} alt={p.title} style={{ borderRadius: 8 }} />
        </div>
        <div>
          <h1 style={{ marginTop: 0 }}>{p.title}</h1>
          <p className="muted">{p.brand} · {p.category}</p>
          <div className="row" style={{ gap: 12, alignItems: "baseline" }}>
            <h2 style={{ margin: 0 }}>${finalPrice.toFixed(2)}</h2>
            {p.discountPercent > 0 && (
              <span style={{ textDecoration: "line-through", color: "var(--gray-600)" }}>
                ${p.price.toFixed(2)}
              </span>
            )}
          </div>
          <p style={{ marginTop: 12 }}>{p.description}</p>
          <p>
            <span className={"badge " + (p.stock > 0 ? "badge-success" : "badge-danger")}>
              {p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}
            </span>
            <span className="badge" style={{ marginLeft: 8 }}>
              ⭐ {p.ratings?.toFixed(1) || "—"} ({p.numReviews || 0} reviews)
            </span>
          </p>

          <div className="row" style={{ gap: 8 }}>
            <input
              type="number" min="1" max={p.stock || 99} value={qty}
              onChange={(e) => setQty(Math.max(1, +e.target.value))}
              className="input" style={{ width: 80 }}
            />
            <button className="btn btn-primary" onClick={onAdd} disabled={p.stock === 0}>
              Add to cart
            </button>
          </div>
        </div>
      </div>

      <section style={{ marginTop: "2rem" }}>
        <h2>Reviews</h2>
        {p.reviews.length === 0 ? (
          <p className="muted">Be the first to review this product.</p>
        ) : (
          <div className="stack">
            {p.reviews.map((r, i) => (
              <div className="card" key={i}>
                <strong>{r.name}</strong> · {"⭐".repeat(r.rating)}
                <p style={{ margin: "0.3rem 0 0" }}>{r.comment}</p>
              </div>
            ))}
          </div>
        )}

        {user && (
          <form onSubmit={submitReview} className="card" style={{ marginTop: "1rem" }}>
            <h4 style={{ marginTop: 0 }}>Write a review</h4>
            <div className="field">
              <label>Rating</label>
              <select className="select" value={review.rating} onChange={(e) => setReview({ ...review, rating: +e.target.value })}>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}
              </select>
            </div>
            <div className="field">
              <label>Comment</label>
              <textarea className="textarea" rows="3" value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} required />
            </div>
            <button className="btn btn-primary">Post review</button>
          </form>
        )}
      </section>
    </div>
  );
}
