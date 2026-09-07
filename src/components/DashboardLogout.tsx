"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

export default function DashboardLogout() {
  const [busy, setBusy] = useState(false);
  const router=useRouter();
  async function logout() {
    setBusy(true);
    await fetch("/api/auth/logout", { method:"POST" }).catch(() => null);
    router.replace("/login"); router.refresh();
  }
  return <button className="dashboard-logout" onClick={logout} disabled={busy}><LogOut />{busy ? "Signing out" : "Log out"}</button>;
}
