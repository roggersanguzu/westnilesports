import DashboardShell from "@/components/DashboardShell";
import ContentManager from "@/components/ContentManager";
import { requireRoles } from "@/lib/permissions";
import { redirect } from "next/navigation";

export default async function ContentPage(){const actor=await requireRoles(["SUPER_ADMIN","ADMIN"]);if(!actor)redirect("/login");return <DashboardShell title="Live content studio" role="ADMIN" userName={actor.name} userEmail={actor.email} activeView="content"><div className="dash-panel"><h2>Publish a section, sport or competition</h2><p>Database content replaces the public editorial fallback immediately. Use licensed or newsroom-owned media and retain its credit.</p><ContentManager/></div></DashboardShell>}
