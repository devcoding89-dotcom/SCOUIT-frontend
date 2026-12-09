export default function StudentLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading student workspace"
      className="admin-page admin-loading"
    >
      <div className="admin-skeleton admin-skeleton-heading" />
      <div className="admin-skeleton admin-skeleton-copy" />
      <div className="admin-stat-grid">
        {Array.from({ length: 4 }, (_, index) => (
          <div className="admin-skeleton admin-skeleton-card" key={index} />
        ))}
      </div>
      <div className="admin-skeleton admin-skeleton-panel" />
    </div>
  );
}
