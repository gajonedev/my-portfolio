const STATUS = {
  live: "En ligne",
  preview: "Aperçu",
  "in-dev": "En développement",
} as const;

export default function ProjectStatus({ status }: { status?: keyof typeof STATUS }) {
  if (!status) return null;
  return (
    <span className="state" data-state={status}>
      {STATUS[status]}
    </span>
  );
}
