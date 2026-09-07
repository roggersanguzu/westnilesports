"use client";

/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useMemo, useState } from "react";
import { Copy, KeyRound, Mail, Plus, RefreshCw, Search, ShieldCheck, UserRoundCheck, UserRoundX } from "lucide-react";

type ManagedUser = {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "ADMIN" | "CONTRIBUTOR" | "FAN";
  status: "ACTIVE" | "SUSPENDED";
  mustChangePassword: boolean;
  createdAt?: string;
  lastLoginAt?: string;
};

const makePassword = () => {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$";
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(bytes, (value) => alphabet[value % alphabet.length]).join("");
};

export default function UserManagement() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [credential, setCredential] = useState<{ name:string;email:string;password:string } | null>(null);
  const [temporaryPassword, setTemporaryPassword] = useState("");

  const load = () => {
    setLoading(true);
    fetch("/api/admin/users", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Accounts could not be loaded.");
        setUsers(data.users || []);
      })
      .catch((reason) => setError(reason.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return term ? users.filter((user) => `${user.name} ${user.email} ${user.role} ${user.status}`.toLowerCase().includes(term)) : users;
  }, [query, users]);

  async function createUser(formData: FormData) {
    setError("");
    setNotice("");
    const password = String(formData.get("temporaryPassword"));
    setBusy("create");
    const response = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(Object.fromEntries(formData)),
    });
    const data = await response.json();
    setBusy("");
    if (!response.ok) return setError(data.error || "The account could not be created.");
    setCredential({ name: data.user.name, email: data.user.email, password });
    setTemporaryPassword("");
    setNotice(`${data.user.name} can now sign in and must replace the temporary password.`);
    load();
  }

  async function updateUser(user: ManagedUser, action: "SUSPEND" | "UNSUSPEND" | "RESET_PASSWORD" | "CHANGE_ROLE", role?: string) {
    const id = user._id || user.id;
    if (!id) return;
    const password = action === "RESET_PASSWORD" ? makePassword() : "";
    setBusy(`${id}-${action}`);
    setError("");
    const response = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action, role, temporaryPassword: password || undefined }),
    });
    const data = await response.json();
    setBusy("");
    if (!response.ok) return setError(data.error || "The account could not be updated.");
    if (password) setCredential({ name: user.name, email: user.email, password });
    setNotice(action === "RESET_PASSWORD" ? `A new temporary password was created for ${user.name}.` : `${user.name}'s account was updated.`);
    setUsers((current) => current.map((item) => (item._id || item.id) === id ? { ...item, ...data.user } : item));
  }

  const copyCredentials = async () => {
    if (!credential) return;
    await navigator.clipboard.writeText(`West Nile Sports login\nEmail: ${credential.email}\nTemporary password: ${credential.password}\nSign in: ${location.origin}/login`);
    setNotice("Login instructions copied securely.");
  };

  return <div className="account-console">
    <section className="account-create">
      <header><div><span>ACCOUNT PROVISIONING</span><h2>Create a newsroom user</h2><p>Assign a verified email and one-time password. The user must change it at first sign-in.</p></div><ShieldCheck /></header>
      <form action={createUser}>
        <label>Full name<input name="name" minLength={2} required placeholder="Reporter or editor name" /></label>
        <label>Login email<input name="email" type="email" required placeholder="name@example.com" /></label>
        <label>Role<select name="role" defaultValue="CONTRIBUTOR"><option value="ADMIN">Admin</option><option value="CONTRIBUTOR">Contributor</option><option value="FAN">Community user</option></select></label>
        <label>Temporary password<div className="temporary-password"><input name="temporaryPassword" value={temporaryPassword} onChange={(event) => setTemporaryPassword(event.target.value)} minLength={8} required placeholder="Minimum 8 characters" /><button type="button" onClick={() => setTemporaryPassword(makePassword())}><KeyRound />Generate</button></div></label>
        <button className="primary-admin-action" disabled={busy === "create"}><Plus />{busy === "create" ? "Creating account" : "Create account"}</button>
      </form>
    </section>

    {credential && <section className="credential-card" role="status"><div><span>ONE-TIME LOGIN</span><h3>{credential.name}</h3><p><b>{credential.email}</b><code>{credential.password}</code></p><small>Share this once. The password is not retained in readable form.</small></div><div><button onClick={copyCredentials}><Copy />Copy instructions</button><a href={`mailto:${credential.email}?subject=${encodeURIComponent("Your West Nile Sports newsroom account")}&body=${encodeURIComponent(`Hello ${credential.name},\n\nYour West Nile Sports login email is ${credential.email}. Your temporary password is ${credential.password}.\n\nSign in at ${location.origin}/login and change the password immediately.`)}`}><Mail />Prepare email</a></div></section>}
    {(error || notice) && <p className={error ? "admin-message error" : "admin-message"}>{error || notice}</p>}

    <section className="account-list">
      <header><div><span>ACCESS DIRECTORY</span><h2>Users and newsroom roles</h2></div><div className="account-tools"><label><Search /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search accounts" /></label><button onClick={load} aria-label="Refresh accounts"><RefreshCw /></button></div></header>
      {loading ? <div className="admin-loading"><RefreshCw />Loading secure account records…</div> : <div className="account-table">
        {visible.map((user) => {
          const id = user._id || user.id || user.email;
          const locked = user.role === "SUPER_ADMIN";
          return <article key={id} className={user.status === "SUSPENDED" ? "suspended" : ""}>
            <div className="account-identity"><i>{user.name.split(/\s+/).map((part) => part[0]).join("").slice(0,2)}</i><span><b>{user.name}</b><small>{user.email}</small></span></div>
            <span className={`role-badge ${user.role.toLowerCase()}`}>{user.role.replace("_", " ")}</span>
            <span className={`status-badge ${user.status.toLowerCase()}`}>{user.status}</span>
            <small className="last-access">{user.lastLoginAt ? `Last login ${new Date(user.lastLoginAt).toLocaleDateString("en-UG")}` : "Has not signed in"}</small>
            <div className="account-actions">
              <select disabled={locked || busy.startsWith(id)} value={user.role} onChange={(event) => updateUser(user, "CHANGE_ROLE", event.target.value)} aria-label={`Change ${user.name}'s role`}><option value="ADMIN">Admin</option><option value="CONTRIBUTOR">Contributor</option><option value="FAN">Community user</option>{locked && <option value="SUPER_ADMIN">Super admin</option>}</select>
              <button disabled={locked || busy.startsWith(id)} onClick={() => updateUser(user, "RESET_PASSWORD")}><KeyRound />Reset password</button>
              <button className={user.status === "ACTIVE" ? "danger" : "restore"} disabled={locked || busy.startsWith(id)} onClick={() => updateUser(user, user.status === "ACTIVE" ? "SUSPEND" : "UNSUSPEND")}>{user.status === "ACTIVE" ? <UserRoundX /> : <UserRoundCheck />}{user.status === "ACTIVE" ? "Suspend" : "Unsuspend"}</button>
            </div>
          </article>;
        })}
        {!visible.length && <div className="admin-loading">No accounts match this search.</div>}
      </div>}
    </section>
  </div>;
}
