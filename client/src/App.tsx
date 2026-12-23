import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import Dashboard from "./components/dashboard";
import ResetPassword from "./components/resetPassword";

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleAuth() {
    setMessage("");

    const { error } = isSignUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setMessage(error.message);
    } else if (isSignUp) {
      setMessage("Account created! You can now log in.");
      setIsSignUp(false);
      setPassword("");
    }
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("You have logged out.");
    }
  }

  async function handlePasswordReset() {
    setMessage("");

    if (!email.trim()) {
      setMessage("Please enter your email address first.");
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Password reset email sent! Check your inbox.");
    }
  }

  if (window.location.pathname === "/reset-password") {
    return <ResetPassword />;
  }

  return (
    <main className="app-container">
      {session ? (
        <Dashboard
          email={session.user.email ?? ""}
          onLogout={handleLogout}
        />
      ) : (
        <div className="auth-page">
          <div className="auth-card">
            <div className="auth-brand">
              <div className="auth-logo">J</div>
              <h1 className="auth-brand-name">jennly</h1>
              <p className="auth-tagline">
                YOUR NEXT ADVENTURE AWAITS
              </p>
            </div>

            <div className="auth-heading">
              <h1>
                {isSignUp ? "Create an Account" : "Welcome Back!"}
              </h1>
              <p>
                {isSignUp
                  ? "Start planning your next adventure."
                  : "Log in to continue planning your adventures."}
              </p>
            </div>

            <form
              className="auth-form"
              onSubmit={(event) => {
                event.preventDefault();
                void handleAuth();
              }}
            >
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />

              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={6}
              />

              {!isSignUp && (
                <button
                  className="auth-forgot"
                  type="button"
                  onClick={handlePasswordReset}
                >
                  Forgot Password?
                </button>
              )}

              <button className="auth-submit" type="submit">
                {isSignUp ? "Create Account" : "Log In"}
              </button>
            </form>

            {message && (
              <p className="auth-message">{message}</p>
            )}

            <div className="auth-switch">
              <span>
                {isSignUp
                  ? "Already have an account?"
                  : "Don't have an account?"}
              </span>

              <button
                type="button"
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setMessage("");
                }}
              >
                {isSignUp ? "Log in" : "Sign up"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}