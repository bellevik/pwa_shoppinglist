type EmptyStateProps = {
  title: string;
  body: string;
};

export function EmptyState({ title, body }: EmptyStateProps) {
  return (
    <div className="soft-panel empty-state">
      <p className="eyebrow">Nothing here yet</p>
      <h3>{title}</h3>
      <p>{body}</p>
    </div>
  );
}
