import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../services/api";
import ProductCard from "../components/ProductCard";
import Filters from "../components/Filters";

export default function CatalogPage() {
  const [params] = useSearchParams();
  const initialQ = params.get("q") || "";
  const [filters, setFilters] = useState({ sort: "-createdAt", page: 1 });
  const [keyword, setKeyword] = useState(initialQ);
  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/products", {
          params: { ...filters, keyword, limit: 12 },
        });
        setData(data);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [filters, keyword]);

  return (
    <div className="container" style={{ padding: "1.5rem 1rem 4rem" }}>
      <div className="row" style={{ marginBottom: "1rem", gap: 8 }}>
        <input
          className="input"
          placeholder="Search…"
          value={keyword}
          onChange={(e) => { setKeyword(e.target.value); setFilters((f) => ({ ...f, page: 1 })); }}
          style={{ maxWidth: 400 }}
        />
        <span className="muted">{data.total} result{data.total !== 1 ? "s" : ""}</span>
      </div>

      <div className="grid cols-3" style={{ alignItems: "start" }}>
        <Filters value={filters} onChange={setFilters} />
        <div style={{ gridColumn: "span 2" }}>
          {loading ? (
            <p>Loading…</p>
          ) : data.items.length === 0 ? (
            <p>No products match your filters.</p>
          ) : (
            <div className="grid products">
              {data.items.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          )}

          {data.pages > 1 && (
            <div className="row" style={{ justifyContent: "center", marginTop: "1.5rem", gap: 6 }}>
              {Array.from({ length: data.pages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  className={"btn " + (filters.page === n ? "btn-primary" : "btn-outline")}
                  onClick={() => setFilters({ ...filters, page: n })}
                >
                  {n}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
