type SectionHeaderProps = {
  title: string;
  description: string;
  count: number;
};

export function SectionHeader({ title, description, count }: SectionHeaderProps) {
  return (
    <div className="section-header">
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      <span className="count-badge">{count}</span>
    </div>
  );
}
