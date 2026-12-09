import {
  AdminDataTable,
  AdminDisabledAction,
  AdminEmptyState,
  AdminPageHeader,
  AdminStatCard,
} from "@/components/admin/admin-ui";

export function StudentUnavailableBanner() {
  return (
    <div className="preview-data-notice" role="note">
      <span aria-hidden="true">i</span>
      <p>
        <strong>Demo preview only.</strong> Sample content is illustrative,
        session-only and not tied to an authenticated student account or the
        Stoics backend.
      </p>
    </div>
  );
}

export function StudentPageHeader({
  eyebrow,
  title,
  description,
  actionLabel,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actionLabel?: string;
}) {
  return (
    <AdminPageHeader
      action={
        actionLabel ? (
          <AdminDisabledAction>{actionLabel}</AdminDisabledAction>
        ) : undefined
      }
      description={description}
      eyebrow={eyebrow}
      title={title}
    />
  );
}

export function StudentStats({
  items,
}: {
  items: readonly { label: string; note: string }[];
}) {
  return (
    <section aria-label="Student overview statistics" className="admin-stat-grid">
      {items.map((item) => (
        <AdminStatCard key={item.label} label={item.label} note={item.note} />
      ))}
    </section>
  );
}

export function StudentTable({
  columns,
  emptyTitle,
  emptyDescription,
}: {
  columns: readonly string[];
  emptyTitle: string;
  emptyDescription: string;
}) {
  return (
    <AdminDataTable
      columns={columns}
      emptyDescription={emptyDescription}
      emptyTitle={emptyTitle}
    />
  );
}

export function StudentEmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return <AdminEmptyState description={description} title={title} />;
}
