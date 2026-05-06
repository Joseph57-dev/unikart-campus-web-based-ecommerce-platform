import type { CartItem } from "../types";

interface CartPageProps {
  items: CartItem[];
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemove: (itemId: string) => void;
  onClear: () => void;
}

export function CartPage({ items, onUpdateQuantity, onRemove, onClear }: CartPageProps) {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <section className="page-section">
      <div className="hero-card">
        <span className="eyebrow">Campus cart</span>
        <h1>Your selected items</h1>
        <p>Review item quantities and contact sellers around MUST for pickup.</p>
      </div>

      {items.length === 0 ? (
        <div className="info-message">Your cart is empty. Add items from the marketplace.</div>
      ) : (
        <div className="cart-layout">
          <div className="cart-list">
            {items.map((item) => (
              <article className="cart-row" key={item.itemId}>
                <div>
                  <span className="category-pill">{item.category || "Campus item"}</span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <strong>UGX {item.price.toLocaleString()}</strong>
                </div>
                <div className="cart-actions">
                  <label>
                    Quantity
                    <input
                      min="1"
                      type="number"
                      value={item.quantity}
                      onChange={(event) => onUpdateQuantity(item.itemId, Number(event.target.value))}
                    />
                  </label>
                  <button className="button secondary" type="button" onClick={() => onRemove(item.itemId)}>
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
          <aside className="cart-summary">
            <span className="eyebrow">Order summary</span>
            <h2>UGX {total.toLocaleString()}</h2>
            <p>{items.length} item{items.length === 1 ? "" : "s"} selected.</p>
            <button className="button primary" type="button">Contact sellers</button>
            <button className="button secondary" type="button" onClick={onClear}>Clear cart</button>
          </aside>
        </div>
      )}
    </section>
  );
}
