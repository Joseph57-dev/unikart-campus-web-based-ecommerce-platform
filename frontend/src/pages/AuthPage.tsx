import { signOutRedirect, UNIVERSITY_EMAIL_DOMAIN } from "../auth/oidcConfig";
import useAuth from "../auth/useAuth";

interface AuthPageProps {
  mode: "login" | "register";
}

export function AuthPage({ mode }: AuthPageProps) {
  const auth = useAuth();

  return (
    <section className="auth-shell">
      <div className="auth-card">
        <span className="eyebrow">{mode === "login" ? "Secure campus login" : "Create your campus account"}</span>
        <h1>{mode === "login" ? "Login with Cognito Hosted UI" : "Register with your MUST email"}</h1>
        <p>Use Amazon Cognito Hosted UI to continue. Only verified <strong>{UNIVERSITY_EMAIL_DOMAIN}</strong> addresses are allowed.</p>
        {auth.isLoading && <div className="info-message">Loading secure university login...</div>}
        {auth.error && <div className="error-message">Authentication error: {auth.error.message}</div>}
        {auth.isAuthenticated && <div className="success-message">Signed in as {auth.user?.profile.email}</div>}
        <button className="button primary" type="button" disabled={auth.isLoading} onClick={() => void auth.signinRedirect()}>
          {mode === "login" ? "Login with University Email" : "Register / Sign in with University Email"}
        </button>
        <button className="button secondary" type="button" onClick={signOutRedirect}>
          Sign out from Cognito
        </button>
      </div>
    </section>
  );
}
