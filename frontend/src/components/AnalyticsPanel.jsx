export default function AnalyticsPanel({ tasks }) {
  const total = tasks.length;
  const pending = tasks.filter((t) => t.status === "pending").length;
  const progress = tasks.filter((t) => t.status === "in_progress").length;
  const done = tasks.filter((t) => t.status === "done").length;

  const completion = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div className="analytics-panel">
      <h2>Analytics</h2>
      <div className="analytics-grid">
        <div className="analytic-card">
          <h3>Total Tasks</h3>
          <p>{total}</p>
        </div>
        <div className="analytic-card">
          <h3>In Progress</h3>
          <p>{progress}</p>
        </div>
        <div className="analytic-card">
          <h3>Done</h3>
          <p>{done}</p>
        </div>
        <div className="analytic-card">
          <h3>Completion</h3>
          <p>{completion}</p>
        </div>
      </div>
    </div>
  );
}
