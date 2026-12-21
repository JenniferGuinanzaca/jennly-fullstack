import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";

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

  return (
    <main>
      <h1>Jennly Travel Planner</h1>

      {session ? (
        <div>
          <h2>Welcome!</h2>
          <p>Logged in as: {session.user.email}</p>
          <button onClick={handleLogout}>Log Out</button>
        </div>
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

          <button onClick={() => {
            setIsSignUp(!isSignUp);
            setMessage("");
          }}>
            {isSignUp
              ? "Already have an account? Log in"
              : "Need an account? Sign up"}
          </button>

          {message && <p>{message}</p>}
        </div>
      )}
    </main>
  );
}
