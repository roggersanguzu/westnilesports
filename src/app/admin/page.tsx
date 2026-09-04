import DashboardShell from "@/components/DashboardShell";
export default function Admin() {
  return (
    <DashboardShell title="Newsroom dashboard" role="ADMIN">
      <div className="dash-cards">
        <article>
          <span>Published</span>
          <b>0</b>
          <small>Approved stories</small>
        </article>
        <article>
          <span>In review</span>
          <b>0</b>
          <small>Contributor submissions</small>
        </article>
        <article>
          <span>Live matches</span>
          <b>0</b>
          <small>Active now</small>
        </article>
        <article>
          <span>Reach</span>
          <b>0</b>
          <small>Readers today</small>
        </article>
      </div>
      <div className="dash-panel">
        <h2>Editorial queue</h2>
        <p>
          New contributor submissions and imported source items will appear here
          for review.
        </p>
      </div>
    </DashboardShell>
  );
}
