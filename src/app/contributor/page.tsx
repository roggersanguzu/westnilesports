import Link from "next/link";
import { redirect } from "next/navigation";
import { Activity, ArrowRight, FileText, Radio, ShieldCheck } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import DashboardLiveCentre from "@/components/DashboardLiveCentre";
import DashboardSecurity from "@/components/DashboardSecurity";
import ContentManager from "@/components/ContentManager";
import { requireRoles } from "@/lib/permissions";

const titles:Record<string,string>={overview:"Contributor workspace",content:"Content workspace",live:"Live match desk",analytics:"Contribution analytics",security:"Security centre"};
export default async function Contributor({searchParams}:{searchParams:Promise<{view?:string;temporary?:string}>}) {
  const actor=await requireRoles(["SUPER_ADMIN", "ADMIN", "CONTRIBUTOR"]); if(!actor) redirect("/login");
  const query=await searchParams;const view=Object.hasOwn(titles,query.view||"")?query.view!:"overview";
  return <DashboardShell title={titles[view]} role="CONTRIBUTOR" userName={actor.name} userEmail={actor.email} activeView={view}>
    {view==="content"?<div className="dash-panel content-workspace"><h2>Update verified content</h2><p>Create or update homepage, sport, competition, team and venue entries assigned by the newsroom.</p><ContentManager/></div>:
    view==="live"?<DashboardLiveCentre/>:
    view==="security"?<DashboardSecurity temporary={query.temporary==="1"}/>:
    view==="analytics"?<div className="dash-panel"><h2>Contribution analytics</h2><p>Your published-content activity will appear here as the newsroom records grow.</p></div>:
    <><div className="dash-cards"><article><FileText/><span>Content access</span><b>Open</b><small>Structured newsroom entries</small></article><article><Radio/><span>Live desk</span><b>UG</b><small>Uganda competitions</small></article><article><ShieldCheck/><span>Account</span><b>Safe</b><small>Protected contributor session</small></article><article><Activity/><span>Status</span><b>Active</b><small>Verified write access</small></article></div><div className="dashboard-launchpad"><Link href="/contributor?view=content"><FileText/><span><b>Prepare public content</b><small>Update assigned sport, team and competition records.</small></span><ArrowRight/></Link><Link href="/contributor?view=live"><Radio/><span><b>Open the local match desk</b><small>Check Uganda fixtures and results before publishing.</small></span><ArrowRight/></Link><Link href="/contributor?view=analytics"><Activity/><span><b>Contribution activity</b><small>Review the newsroom activity available to your role.</small></span><ArrowRight/></Link><Link href="/contributor?view=security"><ShieldCheck/><span><b>Protect your account</b><small>Replace temporary credentials and manage your password.</small></span><ArrowRight/></Link></div><div className="dash-panel status-panel"><h2>Your newsroom workspace</h2><p>The content, live, analytics and security tools stay inside this protected dashboard. Public material changes only when an authorised user saves a verified record.</p></div></>}
  </DashboardShell>;
}
