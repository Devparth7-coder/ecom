import React, { useEffect, useState } from "react";
import api from "../services/api";
import toast from "react-hot-toast";

const empty = {
  title: "", description: "", brand: "", category: "electronics",
  price: 0, stock: 0, discountPercent: 0, images: [""],
};

export default function AdminProducts() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);

  const load = () => api.get("/products?limit=100").then((r) => setItems(r.data.items));
  useEffect(() => { load(); }, []);

  const onEdit = (p) => {
    setEditing(p._id);
    setForm({
      title: p.title, description: p.description, brand: p.brand || "",
      category: p.category, price: p.price, stock: p.stock,
      discountPercent: p.discountPercent || 0, images: p.images?.length ? p.images : [""],
    });
  };

  const onSave = async (e) => {
    e.preventDefault();
    const payload = { ...form, price: +form.price, stock: +form.stock, discountPercent: +form.discountPercent, images: form.images.filter(Boolean) };
    try {
      if (editing) await api.patch(`/products/${editing}`, payload);
      else await api.post("/products", payload);
      toast.success("Saved");
      setEditing(null);
      setForm(empty);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    }
  };

  const onDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try { await api.delete(`/products/${id}`); toast.success("Deleted"); load(); }
    catch (err) { toast.error("Delete failed"); }
  };

  return (
    <div className="container" style={{ padding: "1.5rem 1rem 4rem" }}>
      <h1>Manage products</h1>

      <form className="card" onSubmit={onSave} style={{ marginBottom: 16 }}>
        <h3 style={{ marginTop: 0 }}>{editing ? "Edit product" : "Add product"}</h3>
        <div className="grid cols-2">
          <div className="field"><label>Title</label><input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
          <div className="field"><label>Brand</label><input className="input" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} /></div>
        </div>
        <div className="field"><label>Description</label><textarea className="textarea" rows="3" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
        <div className="grid cols-2">
          <div className="field"><label>Category</label>
            <select className="select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {["electronics","fashion","home","books","sports","beauty","toys","grocery"].map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="field"><label>Image URL</label><input className="input" value={form.images[0]} onChange={(e) => setForm({ ...form, images: [e.target.value] })} /></div>
        </div>
        <div className="grid cols-3">
          <div className="field"><label>Price</label><input className="input" type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div>
          <div className="field"><label>Stock</label><input className="input" type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></div>
          <div className="field"><label>Discount %</label><input className="input" type="number" min="0" max="90" value={form.discountPercent} onChange={(e) => setForm({ ...form, discountPercent: e.target.value })} /></div>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <button className="btn btn-primary" type="submit">{editing ? "Update" : "Create"}</button>
          {editing && <button className="btn btn-outline" type="button" onClick={() => { setEditing(null); setForm(empty); }}>Cancel</button>}
        </div>
      </form>

      <table className="card">
        <thead><tr><th>Image</th><th>Title</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr></thead>
        <tbody>
          {items.map((p) => (
            <tr key={p._id}>
              <td><img src={p.images?.[0]} alt="" style={{ width: 40, height: 40, objectFit: "cover", borderRadius: 4 }} /></td>
              <td>{p.title}</td>
              <td>{p.category}</td>
              <td>${p.price.toFixed(2)}</td>
              <td>{p.stock}</td>
              <td className="row" style={{ gap: 6 }}>
                <button className="btn btn-outline" onClick={() => onEdit(p)}>Edit</button>
                <button className="btn btn-danger" onClick={() => onDelete(p._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
