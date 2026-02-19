export function GapBar({ score }: { score: number }) {
  const color = score >= 60 ? '#dc2626' : score >= 30 ? '#d97706' : '#16a34a';
  return (
    <div className="flex items-center gap-2">
      <div className="w-24 bg-gray-200 rounded-full h-1.5">
        <div className="h-1.5 rounded-full transition-all" style={{ width: `${score}%`, background: color }} />
      </div>
      <span className="text-sm font-medium" style={{ color }}>{score}%</span>
    </div>
  );
}
