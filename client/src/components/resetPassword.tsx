//I forgot my password, so i had to create a reset password page lol
import { useState } from "react";
import { supabase } from "../supabase";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordUpdated, setPasswordUpdated] = useState(false);

  async function handlePasswordUpdate(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setMessage("");

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setMessage("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({
      password,
    });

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
    setMessage(
      "Your password has been updated! Please log in with your new password."
    );
  }

  function goToLogin() {
    window.location.href = "/";
  }

  return (
    <main>
      <h1>Reset Your Password</h1>

      <p>
        {passwordUpdated
          ? "Your password has been successfully changed."
          : "Enter your new password below."}
      </p>

      {!passwordUpdated && (
        <form onSubmit={handlePasswordUpdate}>
          <label htmlFor="new-password">New Password</label>
          <input
            id="new-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={6}
            required
          />

          <label htmlFor="confirm-password">Confirm New Password</label>
          <input
            id="confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            minLength={6}
            required
          />

          <button type="submit" disabled={loading}>
                {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      )}

      {message && <p>{message}</p>}

      <button type="button" onClick={goToLogin}>
            Back to Login
      </button>
    </main>
  );
}
