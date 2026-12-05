import { useMemo, useState } from "react";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { api } from "../services/api";
import { messageFor } from "../services/commerce";
import type { Product } from "../types/catalog";
import { Feedback, Pending, useResource } from "../pages/CommercePages";
import "./merchandising-admin.css";

const offerSections = [
  { id: "deals-of-the-day", name: "Deals of the Day" },
  { id: "best-selling", name: "Best Selling Products" },
  { id: "trending", name: "Trending Products" },
  { id: "season-wise", name: "Season-wise Products" },
  { id: "most-sold", name: "Most Sold Products" },
];

export default function AdminOffers() {
  const products = useResource<Product[]>("/admin/products");
  const [section, setSection] = useState(offerSections[0].id);
  const [productId, setProductId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const rows = products.data || [];
  const assigned = useMemo(() => rows.filter(product => product.offerSections?.includes(section)), [rows, section]);
  const published = rows.filter(product => product.active);
  const unassigned = published.filter(product => !product.offerSections?.includes(section));
  const selectedSection = offerSections.find(item => item.id === section)!;

  async function saveAssignment(product: Product, add: boolean) {
    setBusy(true); setError(""); setMessage("");
    const next = new Set(product.offerSections || []);
    add ? next.add(section) : next.delete(section);
    try {
      await api.put(`/admin/products/${encodeURIComponent(product.id)}`, { ...product, offerSections: [...next] });
      await products.reload();
      setMessage(add ? `${product.name} added to ${selectedSection.name}.` : `${product.name} removed from ${selectedSection.name}.`);
      if (add) setProductId("");
    } catch (reason) { setError(messageFor(reason)); }
    finally { setBusy(false); }
  }

  return <section className="commerce-page admin-page merch-admin">
    <div className="page-heading"><div><h1>Offers</h1><p>Choose which published products appear in each customer-facing collection.</p></div></div>
    <Feedback error={error} message={message}/>
    <Pending {...products} retry={products.reload}/>
    <div className="merch-editor" aria-label="Manage offer collections">
      <div className="merch-form-grid">
        <label>Offer section<select value={section} onChange={event => { setSection(event.target.value); setProductId(""); setMessage(""); }}>
          {offerSections.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select></label>
        <label>Add a published product<select value={productId} onChange={event => setProductId(event.target.value)}>
          <option value="">Choose a product</option>
          {unassigned.map(product => <option key={product.id} value={product.id}>{product.name} · {product.sku}</option>)}
        </select></label>
      </div>
      <button className="primary-button" disabled={busy || !productId} onClick={() => {
        const product = rows.find(item => item.id === productId);
        if (product) void saveAssignment(product, true);
      }}><Plus size={16}/> Add to {selectedSection.name}</button>
    </div>
    <div className="merch-list-tools"><strong>{selectedSection.name}</strong><span>{assigned.length} products</span></div>
    <div className="table-scroll"><table><thead><tr><th>Product</th><th>SKU</th><th>Price</th><th>Action</th></tr></thead><tbody>
      {assigned.map(product => <tr key={product.id}><td><strong>{product.name}</strong></td><td>{product.sku}</td><td>₹{(product.pricePaise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td><td><button className="merch-delete" type="button" disabled={busy} onClick={() => void saveAssignment(product, false)}><Trash2 size={15}/> Remove</button></td></tr>)}
    </tbody></table>{!assigned.length && !products.loading && <p>No products are assigned to this offer section yet. Choose a published product above to add one. <ArrowRight size={14}/></p>}</div>
  </section>;
}
