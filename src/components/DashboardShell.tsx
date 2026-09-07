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
export default function DashboardShell({
  title,
  role,
  activeView = "overview",
  children,
}: {
  title: string;
  role: string;
  activeView?: string;
  children: React.ReactNode;
}) {
  const root = role === "SUPER_ADMIN" ? "/superadmin" : role === "CONTRIBUTOR" ? "/contributor" : "/admin";
  const destination = (view: string) => view === "overview" ? root : `${root}?view=${view}`;
  return (
    <main className="dash">
      <aside>
        <Link href="/">
          <img src="/images/west-nile-sports-logo.png" alt="West Nile Sports" />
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
        <Link href="/">View publication</Link>
      </aside>
      <section className="dash-main">
        <header>
          <div>
            <span>{role.replace("_", " ")}</span>
            <h1>{title}</h1>
          </div>
          <i>System online</i>
        </header>
        {children}
      </section>
    </main>
  );
}
