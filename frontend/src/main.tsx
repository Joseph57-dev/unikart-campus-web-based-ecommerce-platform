import React from "react";
import ReactDOM from "react-dom/client";
import { AuthProvider } from "react-oidc-context";
import { HashRouter } from "react-router-dom";
import App from "./App";
import { cognitoAuthConfig } from "./auth/oidcConfig";
import { ErrorBoundary } from "./components/ErrorBoundary";
import "./index.css";

const isLocalHost = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";

if (import.meta.env.PROD && !isLocalHost && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register("./service-worker.js");
  });
}

const rootElement = document.getElementById("root");

try {
  if (!rootElement) {
    throw new Error("Root element was not found.");
  }

  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <AuthProvider {...cognitoAuthConfig}>
        <HashRouter>
          <ErrorBoundary>
            <App />
          </ErrorBoundary>
        </HashRouter>
      </AuthProvider>
    </React.StrictMode>
  );
} catch (error) {
  if (rootElement) {
    rootElement.innerHTML = `<main style="font-family: system-ui, sans-serif; padding: 2rem; color: #991b1b;"><h1>Unikart failed to start</h1><p>${error instanceof Error ? error.message : "Unknown startup error"}</p></main>`;
  }
}
