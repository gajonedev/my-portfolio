/** Steps along the road; the ball follows the reading (.steps). */
export default function Steps({
  items,
  level = "h3",
}: {
  items: readonly { title: string; description: string }[];
  level?: "h3" | "h4";
}) {
  const Title = level;
  return (
    <ol className="steps">
      {items.map((step) => (
        <li key={step.title}>
          <Title className="t-3">{step.title}</Title>
          <p className="text-soft">{step.description}</p>
        </li>
      ))}
    </ol>
  );
}
