import Link from "next/link";
import { redirect } from "next/navigation";
import { Activity, ArrowRight, FileText, Radio, ShieldCheck } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import DashboardLiveCentre from "@/components/DashboardLiveCentre";
import DashboardSecurity from "@/components/DashboardSecurity";
import DatabaseAnalytics from "@/components/DatabaseAnalytics";
import AdminRecords from "@/components/AdminRecords";
import ContentManager from "@/components/ContentManager";
import { requireRoles } from "@/lib/permissions";

const titles:Record<string,string>={overview:"Newsroom dashboard",content:"Live content studio",live:"Live match operations",submissions:"Submissions and news archive",analytics:"Newsroom analytics",security:"Security centre"};
export default async function Admin({searchParams}:{searchParams:Promise<{view?:string;temporary?:string}>}) {
  const actor=await requireRoles(["SUPER_ADMIN", "ADMIN"]); if(!actor) redirect("/login");
  const query=await searchParams;const view=Object.hasOwn(titles,query.view||"")?query.view!:"overview";
  return <DashboardShell title={titles[view]} role="ADMIN" userName={actor.name} userEmail={actor.email} activeView={view}>
    {view==="content"?<div className="dash-panel content-workspace"><h2>Update public content</h2><p>Publish verified homepage, sport, competition, team and venue information.</p><ContentManager/></div>:
    view==="live"?<DashboardLiveCentre/>:
    view==="security"?<DashboardSecurity temporary={query.temporary==="1"}/>:
    view==="submissions"?<AdminRecords/>:
    view==="analytics"?<DatabaseAnalytics/>:
    <><div className="dash-cards"><article><FileText/><span>Publishing access</span><b>Live</b><small>Structured content studio</small></article><article><Radio/><span>Competition desk</span><b>UG</b><small>Uganda-first records</small></article><article><Activity/><span>Source monitor</span><b>11</b><small>Official and attributed desks</small></article><article><ShieldCheck/><span>Role protection</span><b>Admin</b><small>Verified write access</small></article></div><div className="dashboard-launchpad"><Link href="/admin?view=content"><FileText/><span><b>Open publishing studio</b><small>Update the hero, sports, teams and competitions.</small></span><ArrowRight/></Link><Link href="/admin?view=live"><Radio/><span><b>Monitor Uganda fixtures</b><small>Review published results, tables and source status.</small></span><ArrowRight/></Link><Link href="/admin?view=analytics"><Activity/><span><b>Newsroom analytics</b><small>Inspect verified publishing activity.</small></span><ArrowRight/></Link><Link href="/admin?view=security"><ShieldCheck/><span><b>Secure this account</b><small>Change credentials and review access posture.</small></span><ArrowRight/></Link></div><div className="dash-panel status-panel"><h2>Editorial workspace</h2><p>Every dashboard tool remains inside this protected admin workspace. Use the publication link only when you are ready to inspect the public site.</p></div></>}
  </DashboardShell>;
}
