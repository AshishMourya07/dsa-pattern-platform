interface Props {
  label: string;
  solved: number;
  total: number;
}

export function SolvedProgress({ label, solved, total }: Props) {
  return (
    <div>
      <p className="mb-1.5 text-sm tabular-nums text-muted">
        <strong className="text-white">{solved} / {total}</strong> solved
      </p>
      <progress className="solved-progress" aria-label={label} value={solved} max={total || 1} />
    </div>
  );
}
