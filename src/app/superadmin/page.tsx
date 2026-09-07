import Link from "next/link";
import { redirect } from "next/navigation";
import { Activity, ArrowRight, FileText, Radio, ShieldCheck, Users } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import DashboardLiveCentre from "@/components/DashboardLiveCentre";
import DashboardSecurity from "@/components/DashboardSecurity";
import UserManagement from "@/components/UserManagement";
import ContentManager from "@/components/ContentManager";
import { connectMongo } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Article } from "@/models/Article";
import { Match } from "@/models/Match";
import { IngestedItem } from "@/models/IngestedItem";
import { AuditLog } from "@/models/AuditLog";
import { requireRoles } from "@/lib/permissions";

async function metrics() {
  try {
    await connectMongo();
    const localMatchFilter = { $or: [
      { competition: /Uganda|FUFA|West Nile|Arua|Koboko|Nebbi|Moyo|Yumbe|Adjumani|Maracha|Pakwach|Terego|District|Schools/i },
      { "source.name": /FUFA|Uganda Football|KCCA|West Nile Sports|Newsroom/i },
    ] };
    const [users, activeUsers, articles, matches, review, actions] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ status: "ACTIVE" }),
      Article.countDocuments({ status: "PUBLISHED" }),
      Match.countDocuments({ status: "LIVE", ...localMatchFilter }),
      IngestedItem.countDocuments({ reviewStatus: "PENDING" }),
      AuditLog.countDocuments({ createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } }),
    ]);
    return { users, activeUsers, articles, matches, review, actions, connected: true };
  } catch {
    return { users: 0, activeUsers: 0, articles: 0, matches: 0, review: 0, actions: 0, connected: false };
  }
}

const titles: Record<string, string> = {
  overview: "Platform control centre",
  content: "Live content studio",
  live: "Live match operations",
  accounts: "Account management",
  analytics: "Platform analytics",
  security: "Security centre",
};

export default async function SuperAdmin({ searchParams }: { searchParams: Promise<{ view?: string; temporary?: string }> }) {
  const actor = await requireRoles(["SUPER_ADMIN"]);
  if (!actor) redirect("/login");
  const query = await searchParams;
  const view = Object.hasOwn(titles, query.view || "") ? query.view! : "overview";
  const data = await metrics();
  return (
    <DashboardShell title={titles[view]} role="SUPER_ADMIN" userName={actor.name} userEmail={actor.email} activeView={view}>
      {view === "accounts" ? <UserManagement /> :
       view === "live" ? <DashboardLiveCentre /> :
       view === "security" ? <DashboardSecurity temporary={query.temporary === "1"} /> :
       view === "content" ? <div className="dash-panel content-workspace"><h2>Publish any public section</h2><p>Update the homepage hero, sports, teams, competitions and venue information. Published changes replace public fallback content immediately.</p><ContentManager /></div> :
       view === "analytics" ? <><div className="dash-cards"><article><Users /><span>Active accounts</span><b>{data.activeUsers}</b><small>of {data.users} total</small></article><article><FileText /><span>Published reports</span><b>{data.articles}</b><small>Database articles</small></article><article><Radio /><span>Local live matches</span><b>{data.matches}</b><small>Uganda-filtered feed</small></article><article><ShieldCheck /><span>Security actions</span><b>{data.actions}</b><small>Last 24 hours</small></article></div><div className="dash-panel"><h2>Operational analytics</h2><p>These figures are calculated from live database records. Reader analytics remain separate until a consent-aware analytics provider is configured.</p></div></> :
       <><div className="dash-cards"><article><span>Total accounts</span><b>{data.users}</b><small>{data.activeUsers} active users</small></article><article><span>Published</span><b>{data.articles}</b><small>Live articles</small></article><article><span>Local live matches</span><b>{data.matches}</b><small>Streaming now</small></article><article><span>Needs review</span><b>{data.review}</b><small>Imported items</small></article></div><div className="dashboard-launchpad"><Link href="/superadmin?view=accounts"><Users /><span><b>Manage newsroom accounts</b><small>Create users, assign roles and control access.</small></span><ArrowRight /></Link><Link href="/superadmin?view=live"><Radio /><span><b>Open live operations</b><small>Review Uganda fixtures and source health.</small></span><ArrowRight /></Link><Link href="/superadmin?view=content"><FileText /><span><b>Update public content</b><small>Publish the hero, competitions and sports pages.</small></span><ArrowRight /></Link><Link href="/superadmin?view=security"><Activity /><span><b>Review security</b><small>Protect credentials and access controls.</small></span><ArrowRight /></Link></div><div className="dash-panel status-panel"><h2>System status</h2><p>{data.connected ? "MongoDB is connected. Account management, publishing and local live data are available." : "MongoDB is not connected. Add a valid MONGODB_URI before using account and publishing operations."}</p></div></>}
    </DashboardShell>
  );
}
