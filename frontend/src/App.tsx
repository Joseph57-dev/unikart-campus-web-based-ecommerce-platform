import { useEffect, useMemo, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { setApiAuthToken } from "./api/client";
import { signOutRedirect, UNIVERSITY_EMAIL_DOMAIN } from "./auth/oidcConfig";
import useAuth from "./auth/useAuth";
import { Navigation } from "./components/Navigation";
import { AuthPage } from "./pages/AuthPage";
import { CartPage } from "./pages/CartPage";
import { MarketplacePage } from "./pages/MarketplacePage";
import { SellItemPage } from "./pages/SellItemPage";
import type { CartItem, Item } from "./types";
import "./App.css";

function ProtectedRoute({ isAuthenticated, children }: { isAuthenticated: boolean; children: JSX.Element }) {
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  const auth = useAuth();
  const [cart, setCart] = useState<CartItem[]>(() => {
    const stored = window.localStorage.getItem("unikart-cart");
    return stored ? (JSON.parse(stored) as CartItem[]) : [];
  });
  const navigate = useNavigate();

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const userEmail = typeof auth.user?.profile.email === "string" ? auth.user.profile.email : "";
  const user = auth.isAuthenticated && userEmail ? { email: userEmail } : null;

  useEffect(() => {
    if (auth.isAuthenticated && userEmail && !userEmail.toLowerCase().endsWith(UNIVERSITY_EMAIL_DOMAIN)) {
      void auth.removeUser();
      window.alert("Only MUST emails allowed");
    }
  }, [auth, userEmail]);

  useEffect(() => {
    setApiAuthToken(auth.user?.id_token ?? null);
  }, [auth.user?.id_token]);

  useEffect(() => {
    window.localStorage.setItem("unikart-cart", JSON.stringify(cart));
  }, [cart]);

  function handleLogout(): void {
    void auth.removeUser();
    navigate("/login");
  }

  function addToCart(item: Item): void {
    setCart((current) => {
      const existing = current.find((cartItem) => cartItem.itemId === item.itemId);
      if (existing) {
        return current.map((cartItem) =>
          cartItem.itemId === item.itemId ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem
        );
      }
      return [...current, { ...item, quantity: 1 }];
    });
  }

  function updateQuantity(itemId: string, quantity: number): void {
    setCart((current) =>
      current
        .map((item) => (item.itemId === itemId ? { ...item, quantity: Math.max(1, quantity || 1) } : item))
        .filter((item) => item.quantity > 0)
    );
  }

  function removeFromCart(itemId: string): void {
    setCart((current) => current.filter((item) => item.itemId !== itemId));
  }

  if (auth.isLoading) {
    return <div className="app-loading">Loading secure university session...</div>;
  }

  if (auth.error) {
    return <div className="app-loading">Authentication error: {auth.error.message}</div>;
  }

  return (
    <div className="app-shell">
      <Navigation user={user} onLogout={handleLogout} onHostedLogout={signOutRedirect} cartCount={cartCount} />
      <main className="content-wrap">
        <Routes>
          <Route path="/" element={<MarketplacePage onAddToCart={addToCart} />} />
          <Route
            path="/cart"
            element={<CartPage items={cart} onUpdateQuantity={updateQuantity} onRemove={removeFromCart} onClear={() => setCart([])} />}
          />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/sell" element={<ProtectedRoute isAuthenticated={auth.isAuthenticated}><SellItemPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="footer-bar">Unikart Campus E-Commerce Platform - Serverless release for MUST.</footer>
    </div>
  );
}
