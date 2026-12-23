//I forgot my password, so I had to create a reset password page lol
import { useEffect, useState } from "react";
import { supabase } from "../supabase";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordUpdated, setPasswordUpdated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (!mounted) return;

      setHasSession(!!session);

      if (error) {
        setMessage(error.message);
      } else if (!session) {
        setMessage(
          "Your password reset session could not be found. Please request a new reset link."
        );
      }

      setCheckingSession(false);
    }

    void checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;

      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") {
        setHasSession(!!session);
        setMessage("");
        setCheckingSession(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handlePasswordUpdate(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setMessage("");

    if (!hasSession) {
      setMessage(
        "Your recovery session is missing. Please request a new password reset link."
      );
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Your passwords don't match. Please try again.");
      return;
    }

    if (password.length < 6) {
      setMessage("Your password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setMessage(error.message);
      setLoading(false);
      return;
    }

    const { error: logoutError } = await supabase.auth.signOut();

    setLoading(false);

    if (logoutError) {
      setMessage(
        "Password updated, but logout failed. Please log out manually."
      );
      return;
    }

    setPassword("");
    setConfirmPassword("");
    setPasswordUpdated(true);
    setHasSession(false);
    setMessage(
      "Your password has been updated! You can now log in with your new password."
    );
  }

  return (
    <main className="auth-page">
      <div className="auth-card reset-card">
        <div className="auth-brand">
          <div className="auth-logo">J</div>
          <h1 className="auth-brand-name">jennly</h1>
          <p className="auth-tagline">
            YOUR NEXT ADVENTURE AWAITS
          </p>
        </div>

        <div className="auth-heading">
          <h1>
            {passwordUpdated
              ? "Password updated!"
              : "Reset your password"}
          </h1>

          <p>
            {passwordUpdated
              ? "You're all set! Your new password is ready to use."
              : "Almost there! Choose a new password for your Jennly account."}
          </p>
        </div>

        {checkingSession ? (
          <p className="auth-message">
            Verifying your reset link...
          </p>
        ) : !passwordUpdated && hasSession ? (
          <form
            className="auth-form"
            onSubmit={handlePasswordUpdate}
          >
            <label htmlFor="new-password">New password</label>
            <input
              id="new-password"
              type="password"
              placeholder="Enter your new password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={6}
              autoComplete="new-password"
              required
            />

            <label htmlFor="confirm-password">
              Confirm new password
            </label>
            <input
              id="confirm-password"
              type="password"
              placeholder="Re-enter your new password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              minLength={6}
              autoComplete="new-password"
              required
            />

            <button
              className="auth-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Updating password..." : "Update Password"}
            </button>
          </form>
        ) : null}

        {message && (
          <p className="auth-message">{message}</p>
        )}

        <div className="auth-switch">
          <button
            type="button"
            onClick={() => {
              window.location.href = "/";
            }}
          >
            ← Back to log in
          </button>
        </div>
      </div>
    </main>
  );
}
