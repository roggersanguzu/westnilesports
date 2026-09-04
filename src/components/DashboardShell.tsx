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
  children,
}: {
  title: string;
  role: string;
  children: React.ReactNode;
}) {
  return (
    <main className="dash">
      <aside>
        <Link href="/">
          <img src="/images/west-nile-sports-logo.png" alt="West Nile Sports" />
        </Link>
        <nav>
          <Link className="active" href={role === "SUPER_ADMIN" ? "/superadmin" : "/admin"}>
            <LayoutDashboard />
            Overview
          </Link>
          <Link href="/admin/content">
            <FileText />
            Content
          </Link>
          <Link href="/scores">
            <Radio />
            Live centre
          </Link>
          {role === "SUPER_ADMIN" && (
            <Link href="/superadmin">
              <Users />
              Accounts
            </Link>
          )}
          <Link href="/trending">
            <Activity />
            Analytics
          </Link>
          <Link href="/account">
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
