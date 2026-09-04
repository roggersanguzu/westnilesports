import DashboardShell from "@/components/DashboardShell";
export default function Contributor() {
  return (
    <DashboardShell title="Contributor workspace" role="CONTRIBUTOR">
      <div className="dash-cards">
        <article>
          <span>Drafts</span>
          <b>0</b>
          <small>Work in progress</small>
        </article>
        <article>
          <span>Submitted</span>
          <b>0</b>
          <small>Awaiting review</small>
        </article>
        <article>
          <span>Published</span>
          <b>0</b>
          <small>Approved by editors</small>
        </article>
        <article>
          <span>Total reads</span>
          <b>0</b>
          <small>Published work</small>
        </article>
      </div>
      <div className="dash-panel">
        <h2>Your stories</h2>
        <p>
          Create a draft and submit it to an Admin. Contributors cannot publish
          directly.
        </p>
        <button>Start a new story</button>
      </div>
    </DashboardShell>
  );
}
