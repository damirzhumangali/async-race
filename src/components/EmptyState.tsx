interface EmptyStateProps {
  title: string;
  description: string;
}

export const EmptyState = ({ title, description }: EmptyStateProps) => (
  <div className="empty-state">
    <p className="empty-state__eyebrow">Pit Lane</p>
    <h3>{title}</h3>
    <p>{description}</p>
  </div>
);
