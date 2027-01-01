/** "1 200 000 FCFA et +": the amount never breaks, what follows is smaller. */
export default function Price({ value }: { value: string }) {
  const [amount, more] = value.split(/ (?=et \+$)/);
  return (
    <p className="price">
      {amount.replaceAll(" ", "\u00a0")}
      {more && <span className="price-more"> et plus</span>}
    </p>
  );
}
