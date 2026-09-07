"use client";

import { useState } from "react";
import { Eye, EyeOff, KeyRound, LockKeyhole, ShieldCheck } from "lucide-react";

export default function DashboardSecurity({ temporary = false }: { temporary?: boolean }) {
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(temporary ? "Replace your temporary password before continuing newsroom work." : "");
  const [error, setError] = useState("");

  async function changePassword(formData: FormData) {
    setBusy(true);
    setError("");
    setMessage("");
    const response = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(Object.fromEntries(formData)),
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) return setError(data.error || "The password could not be changed.");
    setMessage("Password updated. Your account is ready for newsroom work.");
  }

  return <div className="security-console">
    <section className="security-posture"><ShieldCheck /><div><span>ACCOUNT SECURITY</span><h2>Protected newsroom access</h2><p>Passwords are stored as secure hashes. Session cookies are HTTP-only and role checks are enforced on every protected operation.</p></div></section>
    <section className="password-change"><header><LockKeyhole /><div><span>CREDENTIAL CONTROL</span><h2>Change your password</h2></div></header><form action={changePassword}>
      <label>Current password<input name="currentPassword" type={show ? "text" : "password"} minLength={8} required autoComplete="current-password" /></label>
      <label>New password<input name="newPassword" type={show ? "text" : "password"} minLength={8} required autoComplete="new-password" /></label>
      <button type="button" className="password-visibility" onClick={() => setShow(!show)}>{show ? <EyeOff /> : <Eye />}{show ? "Hide passwords" : "Show passwords"}</button>
      <button className="primary-admin-action" disabled={busy}><KeyRound />{busy ? "Updating password" : "Update password"}</button>
    </form>{(message || error) && <p className={error ? "admin-message error" : "admin-message"}>{error || message}</p>}</section>
  </div>;
}
