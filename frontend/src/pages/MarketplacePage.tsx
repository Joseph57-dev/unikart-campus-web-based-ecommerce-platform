import { FormEvent, useEffect, useState } from "react";
import { getFriendlyApiError } from "../api/client";
import { listItems, searchItems } from "../api/items";
import { sampleItems } from "../data/sampleItems";
import type { Item } from "../types";

interface MarketplacePageProps {
  onAddToCart: (item: Item) => void;
}

const formatUGX = (value: number): string => `UGX ${Math.round(value).toLocaleString("en-UG")}`;

const getDiscount = (item: Item): number | null => {
  if (!item.oldPrice || item.oldPrice <= item.price) return null;
  return Math.round(((item.oldPrice - item.price) / item.oldPrice) * 100);
};

export function MarketplacePage({ onAddToCart }: MarketplacePageProps) {
  const [items, setItems] = useState<Item[]>([]);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadItems(): Promise<void> {
    setLoading(true);
    setError("");
    try {
      const apiItems = await listItems();
      setItems(apiItems.length ? apiItems : sampleItems);
    } catch (err) {
      setError(`${getFriendlyApiError(err)} Showing sample campus items for local testing.`);
      setItems(sampleItems);
    } finally {
      setLoading(false);
    }
  }

  async function onSearch(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (query.trim()) {
        const apiItems = await searchItems(query.trim());
        const fallbackItems = sampleItems.filter((item) =>
          `${item.title} ${item.description} ${item.location}`.toLowerCase().includes(query.trim().toLowerCase())
        );
        setItems(apiItems.length ? apiItems : fallbackItems);
      } else {
        await loadItems();
      }
    } catch (err) {
      setError(`${getFriendlyApiError(err)} Showing matching sample items for local testing.`);
      setItems(
        sampleItems.filter((item) =>
          `${item.title} ${item.description} ${item.location}`.toLowerCase().includes(query.trim().toLowerCase())
        )
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadItems();
  }, []);

  const categories = ["All", ...Array.from(new Set(sampleItems.map((item) => item.category || "Campus item")))];
  const visibleItems = (Array.isArray(items) ? items : sampleItems).filter(
    (item) => selectedCategory === "All" || (item.category || "Campus item") === selectedCategory
  );

  return (
    <section className="page-section">
      <div className="hero-card">
        <span className="eyebrow">MUST-only marketplace</span>
        <h1>Campus deals with real UGX prices</h1>
        <p>Shop Jumia-style listings from verified MUST students around Town Campus Hall and Kihumuro Halls.</p>
        <form className="search-row" onSubmit={onSearch}>
          <div className="search-input-wrap">
            <span aria-hidden="true">🔎</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search deals: laptops, sneakers, phones, food..." />
          </div>
          <button className="button primary search-button" type="submit">Search</button>
        </form>
      </div>

      <div className="category-filter-bar" aria-label="Product categories">
        {categories.map((category) => (
          <button
            className={category === selectedCategory ? "category-filter active" : "category-filter"}
            key={category}
            type="button"
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {error && <div className="error-message">{error}</div>}
      {loading && <div className="info-message">Loading marketplace items...</div>}

      <div className="product-grid">
        {!loading && visibleItems.length === 0 && <div className="info-message">No items listed yet.</div>}
        {visibleItems.map((item) => {
          const discount = getDiscount(item);

          return (
          <article className="product-card jumia-card" key={item.itemId}>
            <div className="product-image-wrap">
              {discount && <span className="discount-badge">-{discount}%</span>}
              <img src={item.imageUrl || "/placeholder.jpg"} alt={item.title} className="product-photo" />
            </div>
            <div className="product-body">
              <div className="product-meta-row">
                <span className="category-pill">{item.category || "Campus item"}</span>
              </div>
              <h3>{item.title}</h3>
              <p className="product-description">{item.description}</p>
              <div className="price-row">
                <strong>{formatUGX(item.price)}</strong>
                {item.oldPrice && <span>{formatUGX(item.oldPrice)}</span>}
              </div>
              <div className="rating-row" aria-label={`Rated ${item.rating || 4.5} out of 5`}>
                <span>{"★".repeat(Math.round(item.rating || 4.5))}{"☆".repeat(5 - Math.round(item.rating || 4.5))}</span>
                <small>({item.reviewCount || 0})</small>
              </div>
              <small>Listed {new Date(item.createdAt).toLocaleString()}</small>
              <div className="product-actions">
                <button className="button secondary" type="button" onClick={() => setSelectedItem(item)}>View details</button>
                <button className="button primary" type="button" onClick={() => onAddToCart(item)}>Add to cart</button>
              </div>
            </div>
          </article>
          );
        })}
      </div>

      {selectedItem && (
        <div className="modal-backdrop" role="presentation" onClick={() => setSelectedItem(null)}>
          <article className="detail-modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            <button className="modal-close" type="button" onClick={() => setSelectedItem(null)}>×</button>
            <img src={selectedItem.imageUrl || "/placeholder.jpg"} alt={selectedItem.title} className="detail-image" />
            <span className="category-pill">{selectedItem.category || "Campus item"}</span>
            <h2>{selectedItem.title}</h2>
            <p>{selectedItem.description}</p>
            <div className="price-row">
              <strong>{formatUGX(selectedItem.price)}</strong>
              {selectedItem.oldPrice && <span>{formatUGX(selectedItem.oldPrice)}</span>}
            </div>
            <div className="rating-row">
              <span>{"★".repeat(Math.round(selectedItem.rating || 4.5))}{"☆".repeat(5 - Math.round(selectedItem.rating || 4.5))}</span>
              <small>({selectedItem.reviewCount || 0} reviews)</small>
            </div>
            <small>Listed {new Date(selectedItem.createdAt).toLocaleString()}</small>
            <button className="button primary" type="button" onClick={() => onAddToCart(selectedItem)}>Add to cart</button>
          </article>
        </div>
      )}
    </section>
  );
}
