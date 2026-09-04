import DashboardShell from "@/components/DashboardShell";
import { connectMongo } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Article } from "@/models/Article";
import { Match } from "@/models/Match";
import { IngestedItem } from "@/models/IngestedItem";
async function metrics() {
  try {
    await connectMongo();
    const [users, articles, matches, review] = await Promise.all([
      User.countDocuments(),
      Article.countDocuments({ status: "PUBLISHED" }),
      Match.countDocuments({ status: "LIVE" }),
      IngestedItem.countDocuments({ reviewStatus: "PENDING" }),
    ]);
    return { users, articles, matches, review, connected: true };
  } catch {
    return { users: 0, articles: 0, matches: 0, review: 0, connected: false };
  }
}
export default async function SuperAdmin() {
  const data = await metrics();
  return (
    <DashboardShell title="Platform control centre" role="SUPER_ADMIN">
      <div className="dash-cards">
        <article>
          <span>Total accounts</span>
          <b>{data.users}</b>
          <small>All roles</small>
        </article>
        <article>
          <span>Published</span>
          <b>{data.articles}</b>
          <small>Live articles</small>
        </article>
        <article>
          <span>Live matches</span>
          <b>{data.matches}</b>
          <small>Streaming now</small>
        </article>
        <article>
          <span>Needs review</span>
          <b>{data.review}</b>
          <small>Imported items</small>
        </article>
      </div>
      <div className="dash-panel">
        <h2>System status</h2>
        <p>
          {data.connected
            ? "MongoDB is connected. Account management, publishing and live data are available."
            : "MongoDB is not connected. Add a valid MONGODB_URI before using account and publishing operations."}
        </p>
      </div>
    </DashboardShell>
  );
}
