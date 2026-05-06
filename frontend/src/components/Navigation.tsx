import { Link, NavLink } from "react-router-dom";
import type { AuthUser } from "../types";

interface NavigationProps {
  user: AuthUser | null;
  onLogout: () => void;
  onHostedLogout: () => void;
  cartCount: number;
}

export function Navigation({ user, onLogout, onHostedLogout, cartCount }: NavigationProps) {
  return (
    <header className="topbar">
      <Link className="brand" to="/">
        <img src="./shopping-bag-logo.svg" alt="Unikart Logo" className="brand-logo" />
        <span>Unikart</span>
        <small>MUST Campus Marketplace</small>
      </Link>
      <nav className="nav-links">
        <NavLink to="/">Marketplace</NavLink>
        <NavLink to="/cart">Cart ({cartCount})</NavLink>
        <NavLink to="/sell">Sell Item</NavLink>
        {!user && <NavLink to="/login">Login</NavLink>}
        {!user && <NavLink to="/register">Register</NavLink>}
      </nav>
      {user && (
        <div className="user-info">
          <span>{user.email}</span>
          <button className="button secondary" type="button" onClick={onLogout}>Logout</button>
          <button className="button secondary" type="button" onClick={onHostedLogout}>Cognito logout</button>
        </div>
      )}
    </header>
  );
}
