/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import {
  Activity,
  FileText,
  LayoutDashboard,
  Radio,
  ShieldCheck,
  Users,
} from "lucide-react";
import DashboardLogout from "@/components/DashboardLogout";
export default function DashboardShell({
  title,
  role,
  userName,
  userEmail,
  activeView = "overview",
  children,
}: {
  title: string;
  role: string;
  userName: string;
  userEmail: string;
  activeView?: string;
  children: React.ReactNode;
}) {
  const root = role === "SUPER_ADMIN" ? "/superadmin" : role === "CONTRIBUTOR" ? "/contributor" : "/admin";
  const destination = (view: string) => view === "overview" ? root : `${root}?view=${view}`;
  return (
    <main className="dash">
      <aside>
        <Link href="/">
          <img src="/images/official-logo-source.png" alt="West Nile Sports" />
        </Link>
        <nav>
          <Link className={activeView === "overview" ? "active" : ""} href={destination("overview")}>
            <LayoutDashboard />
            Overview
          </Link>
          <Link className={activeView === "content" ? "active" : ""} href={destination("content")}>
            <FileText />
            Content
          </Link>
          <Link className={activeView === "live" ? "active" : ""} href={destination("live")}>
            <Radio />
            Live centre
          </Link>
          {role !== "CONTRIBUTOR" && <Link className={activeView==="submissions"?"active":""} href={destination("submissions")}><FileText/>Submissions & news</Link>}
          {role === "SUPER_ADMIN" && (
            <Link className={activeView === "accounts" ? "active" : ""} href={destination("accounts")}>
              <Users />
              Accounts
            </Link>
          )}
          <Link className={activeView === "analytics" ? "active" : ""} href={destination("analytics")}>
            <Activity />
            Analytics
          </Link>
          <Link className={activeView === "security" ? "active" : ""} href={destination("security")}>
            <ShieldCheck />
            Security
          </Link>
        </nav>
        <div className="dashboard-account">
          <i>{userName.split(/\s+/).map((part) => part[0]).join("").slice(0,2).toUpperCase()}</i>
          <span><b>{userName}</b><small>{userEmail}</small></span>
          <DashboardLogout />
        </div>
        <Link href="/">View publication</Link>
      </aside>
      <section className="dash-main">
        <header>
          <div>
            <span>{role.replace("_", " ")}</span>
            <h1>{title}</h1>
          </div>
          <div className="dashboard-header-user"><span>Signed in as</span><b>{userName}</b><i>System online</i></div>
        </header>
        {children}
      </section>
    </main>
  );
}
