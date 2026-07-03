import React, { useEffect, useState } from "react";
import api from "../services/api";

const CATEGORIES = [
  "", "electronics", "fashion", "home", "books",
  "sports", "beauty", "toys", "grocery",
];
const SORTS = [
  { v: "-createdAt", l: "Newest" },
  { v: "price",      l: "Price: low → high" },
  { v: "-price",     l: "Price: high → low" },
  { v: "-ratings",   l: "Top rated" },
];

export default function Filters({ value, onChange }) {
  const [cats, setCats] = useState(CATEGORIES);
  useEffect(() => {
    api.get("/products/categories").then((r) => {
      setCats(["", ...r.data]);
    }).catch(() => {});
  }, []);

  const set = (patch) => onChange({ ...value, ...patch });

  return (
    <aside className="card" style={{ position: "sticky", top: 80 }}>
      <h3 style={{ marginTop: 0 }}>Filters</h3>

      <div className="field">
        <label>Category</label>
        <select className="select" value={value.category || ""} onChange={(e) => set({ category: e.target.value, page: 1 })}>
          {cats.map((c) => (
            <option key={c} value={c}>{c || "All categories"}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <label>Sort by</label>
        <select className="select" value={value.sort} onChange={(e) => set({ sort: e.target.value, page: 1 })}>
          {SORTS.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
        </select>
      </div>

      <div className="field">
        <label>Min price</label>
        <input className="input" type="number" min="0" value={value.minPrice || ""} onChange={(e) => set({ minPrice: e.target.value, page: 1 })} />
      </div>
      <div className="field">
        <label>Max price</label>
        <input className="input" type="number" min="0" value={value.maxPrice || ""} onChange={(e) => set({ maxPrice: e.target.value, page: 1 })} />
      </div>

      <button className="btn btn-outline btn-block" onClick={() => onChange({ sort: "-createdAt", page: 1 })}>
        Clear filters
      </button>
    </aside>
  );
}
