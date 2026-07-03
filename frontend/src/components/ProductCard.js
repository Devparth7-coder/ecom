import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import toast from "react-hot-toast";

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const finalPrice = product.finalPrice ?? product.price * (1 - (product.discountPercent || 0) / 100);

  const onAdd = async (e) => {
    e.preventDefault();
    try {
      await addItem(product._id, 1);
      toast.success("Added to cart");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add");
    }
  };

  return (
    <Link to={`/products/${product._id}`} className="card" style={styles.card}>
      <div style={styles.imgWrap}>
        <img
          src={product.images?.[0] || product.thumbnail || "https://via.placeholder.com/300"}
          alt={product.title}
          loading="lazy"
        />
        {product.discountPercent > 0 && (
          <span className="badge badge-warn" style={styles.discount}>
            −{product.discountPercent}%
          </span>
        )}
      </div>
      <h4 style={styles.title}>{product.title}</h4>
      <div className="row" style={{ gap: 8, alignItems: "baseline" }}>
        <strong style={{ fontSize: "1.1rem" }}>${finalPrice.toFixed(2)}</strong>
        {product.discountPercent > 0 && (
          <span style={styles.oldPrice}>${product.price.toFixed(2)}</span>
        )}
      </div>
      <div className="row" style={{ justifyContent: "space-between", marginTop: 8 }}>
        <span style={{ fontSize: "0.85rem", color: "var(--gray-600)" }}>
          ⭐ {product.ratings?.toFixed(1) || "—"} ({product.numReviews || 0})
        </span>
        <button className="btn btn-primary" onClick={onAdd} style={{ padding: "0.35rem 0.7rem", fontSize: "0.85rem" }}>
          Add
        </button>
      </div>
    </Link>
  );
}

const styles = {
  card: {
    display: "flex",
    flexDirection: "column",
    gap: "0.4rem",
    transition: "transform 0.15s",
  },
  imgWrap: {
    position: "relative",
    aspectRatio: "1/1",
    background: "white",
    borderRadius: 6,
    overflow: "hidden",
    marginBottom: 4,
  },
  discount: { position: "absolute", top: 8, left: 8 },
  title: {
    margin: "4px 0 0",
    fontSize: "0.95rem",
    lineHeight: 1.3,
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
  },
  oldPrice: { textDecoration: "line-through", color: "var(--gray-600)", fontSize: "0.85rem" },
};
