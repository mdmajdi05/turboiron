export function QuickAnswerBox({ title, text }: { title: string; text: string }) {
  return (
    <aside className="quick-answer" aria-label="Quick answer">
      <div className="eyebrow">Quick answer</div>
      <h2>{title}</h2>
      <p>{text}</p>
    </aside>
  );
}
