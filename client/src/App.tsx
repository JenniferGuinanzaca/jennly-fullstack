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
    <main>
      <h1>Jennly Travel Planner</h1>

      {session ? (
        <Dashboard
          email={session.user.email ?? ""}
          onLogout={handleLogout}
        />
      ) : (
        <div>
          <h2>{isSignUp ? "Create an Account" : "Log In"}</h2>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              void handleAuth();
            }}
          >
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={6}
            />

            <button type="submit">
              {isSignUp ? "Sign Up" : "Log In"}
            </button>
          </form>

          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setMessage("");
            }}
          >
            {isSignUp
              ? "Already have an account? Log in"
              : "Need an account? Sign up"}
          </button>

          {!isSignUp && (
            <button type="button" onClick={handlePasswordReset}>
              Forgot Password?
            </button>
          )}

          {message && <p>{message}</p>}
        </div>
      )}
    </main>
  );
}
