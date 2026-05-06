import { FormEvent, useState } from "react";
import { createItem } from "../api/items";
import { getFriendlyApiError } from "../api/client";
import type { CreateItemInput, Item, Location } from "../types";

const locations: Location[] = ["Town Campus Hall", "Kihumuro Halls"];

export function SellItemPage() {
  const [form, setForm] = useState<CreateItemInput>({
    title: "",
    price: 0,
    location: "Town Campus Hall",
    description: ""
  });
  const [created, setCreated] = useState<Item | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError("");
    setCreated(null);
    setLoading(true);

    try {
      const item = await createItem(form);
      setCreated(item);
      setForm({ title: "", price: 0, location: "Town Campus Hall", description: "" });
    } catch (err) {
      setError(getFriendlyApiError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-shell">
      <form className="auth-card wide-card" onSubmit={onSubmit}>
        <span className="eyebrow">Verified sellers only</span>
        <h1>List an item</h1>
        <p>Your Cognito token is attached automatically. Backend validation rejects non-MUST accounts.</p>
        {error && <div className="error-message">{error}</div>}
        {created && <div className="success-message">Item listed: {created.title}</div>}
        <label>
          Title
          <input value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} required />
        </label>
        <label>
          Price UGX
          <input type="number" min="1" value={form.price || ""} onChange={(event) => setForm((current) => ({ ...current, price: Number(event.target.value) }))} required />
        </label>
        <label>
          Location
          <select value={form.location} onChange={(event) => setForm((current) => ({ ...current, location: event.target.value as Location }))}>
            {locations.map((location) => <option key={location} value={location}>{location}</option>)}
          </select>
        </label>
        <label>
          Description
          <textarea value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} required rows={5} />
        </label>
        <button className="button primary" type="submit" disabled={loading}>{loading ? "Listing..." : "List item"}</button>
      </form>
    </section>
  );
}
