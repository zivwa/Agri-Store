import { useState, type FormEvent } from "react";
import { ResilientImage } from "../../components/ResilientImage";
import { Feedback, Pending, useResource } from "../pages/CommercePages";
import { api, resolveMediaUrl } from "../services/api";
import { messageFor } from "../services/commerce";
import "./merchandising-admin.css";

const brandSections = [
  { id: "top", label: "Top Agricultural Brands" },
  { id: "seeds", label: "Seeds Brands" },
  { id: "pesticides", label: "Pesticides Brands" },
];
export type Brand = { name: string; imageUrl: string; placements?: string[] };

export default function AdminBrands() {
  const brands = useResource<Brand[]>("/brands");
  const [name, setName] = useState("");
  const [placements, setPlacements] = useState(["top"]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const file = data.get("file");
    setMessage("");
    if (file instanceof File && file.size > 5 * 1024 * 1024) {
      setError("Choose a logo up to 5 MB.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { data: brand } = await api.post<Brand>("/admin/brands", data);
      form.reset();
      setName("");
      setPlacements(["top"]);
      setMessage(`${brand.name} saved.`);
      brands.reload();
    } catch (failure) {
      setError(messageFor(failure));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="commerce-page admin-page merch-admin">
      <div className="page-heading">
        <div><h1>Brands</h1><p>Add brands for the storefront and product editor.</p></div>
      </div>
      <form className="merch-editor" onSubmit={save}>
        <div className="merch-form-grid">
          <label>Brand name
            <input name="name" value={name} onChange={(event) => setName(event.target.value)} maxLength={120} required disabled={busy} />
          </label>
          <label>Logo (optional)
            <input name="file" type="file" accept=".png,.jpg,.jpeg,.webp" disabled={busy} />
            <small>PNG, JPEG or WebP, up to 5 MB.</small>
          </label>
        </div>
        <fieldset className="merch-repeat">
          <legend>Homepage brand sections</legend>
          {brandSections.map(({ id, label }) => (
            <label key={id} style={{ display: "block" }}>
              <input
                type="checkbox"
                name="placements"
                value={id}
                checked={placements.includes(id)}
                disabled={busy}
                onChange={({ target }) => setPlacements((current) =>
                  target.checked ? [...current, id] : current.filter((value) => value !== id)
                )}
              /> {label}
            </label>
          ))}
        </fieldset>
        <Feedback error={error} message={message} />
        <button className="primary-button" disabled={busy || !name.trim() || !placements.length}>{busy ? "Saving…" : "Save brand"}</button>
      </form>
      <Pending {...brands} retry={brands.reload} />
      {brands.data?.length === 0 && <p>No brands have been added yet.</p>}
      {!!brands.data?.length && (
        <div className="table-scroll">
          <table>
            <thead><tr><th scope="col">Brand</th><th scope="col">Logo</th><th scope="col">Homepage sections</th><th scope="col">Actions</th></tr></thead>
            <tbody>
              {brands.data.map((brand) => (
                <tr key={brand.name}>
                  <td>{brand.name}</td>
                  <td>{brand.imageUrl && <ResilientImage src={resolveMediaUrl(brand.imageUrl)} alt="" width={64} height={40} style={{ objectFit: "contain" }} />}</td>
                  <td>{brandSections.filter(({ id }) => (brand.placements ?? ["top"]).includes(id)).map(({ label }) => label).join(", ")}</td>
                  <td><button type="button" disabled={busy} onClick={() => {
                    setName(brand.name);
                    setPlacements(brand.placements ?? ["top"]);
                    setError("");
                    setMessage("");
                  }}>Edit placement or logo</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
