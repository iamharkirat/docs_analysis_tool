export function ConfidenceDot({ confidence }: { confidence: number }) {
  const color = confidence >= 75 ? '#16a34a' : confidence >= 50 ? '#d97706' : '#9ca3af';
  return (
    <span
      className="inline-block w-2 h-2 rounded-full flex-shrink-0"
      style={{ background: color }}
      title={`Detection confidence: ${confidence}%`}
    />
  );
}
