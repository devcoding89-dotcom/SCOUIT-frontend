import {
  AdminDataTable,
  AdminDisabledAction,
  AdminEmptyState,
  AdminPageHeader,
  AdminStatCard,
} from "@/components/admin/admin-ui";

export function TeacherUnavailableBanner() {
  return (
    <div className="preview-data-notice" role="note">
      <span aria-hidden="true">i</span>
      <p>
        <strong>This feature is unavailable.</strong> Teacher profile and
        account settings require a protected backend service.
      </p>
    </div>
  );
}

export function TeacherPageHeader({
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
        actionLabel ? <AdminDisabledAction>{actionLabel}</AdminDisabledAction> : undefined
      }
      description={description}
      eyebrow={eyebrow}
      title={title}
    />
  );
}

export function TeacherStats({
  items,
}: {
  items: readonly { label: string; note: string }[];
}) {
  return (
    <section aria-label="Teaching overview statistics" className="admin-stat-grid">
      {items.map((item) => (
        <AdminStatCard key={item.label} label={item.label} note={item.note} />
      ))}
    </section>
  );
}

export function TeacherTable({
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

export function TeacherEmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return <AdminEmptyState description={description} title={title} />;
}
