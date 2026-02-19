import { FEATURE_MAP } from '@/lib/features';

interface Props {
  featureId: string;
  onClose: () => void;
}

function PlanChip({ plan }: { plan: string }) {
  const cls = plan === 'Enterprise' ? 'badge-enterprise' : plan === 'Pro' ? 'badge-pro' : 'badge-hobby';
  return <span className={cls}>{plan}</span>;
}

export function DetailPanel({ featureId, onClose }: Props) {
  const feature = FEATURE_MAP[featureId];
  if (!feature) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60"
      onClick={onClose}
    >
      <div
        className="bg-[#161b22] border border-[#30363d] rounded-2xl shadow-2xl max-w-md w-full p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="font-bold text-[#e6edf3]">{feature.featureName}</h3>
            <div className="flex gap-2 mt-1.5">
              <PlanChip plan={feature.plan} />
              <span className="text-xs text-[#8b949e] capitalize">{feature.group}</span>
            </div>
          </div>
          <button onClick={onClose} className="text-[#8b949e] hover:text-[#e6edf3] text-2xl leading-none">×</button>
        </div>

        <p className="text-sm text-[#8b949e] mb-4 leading-relaxed">{feature.description}</p>

        <div className="bg-[#1a9e5e]/10 border border-[#1a9e5e]/20 rounded-xl p-4">
          <p className="text-[10px] font-bold text-[#1a9e5e] uppercase tracking-wider mb-2">Sales Talking Point</p>
          <p className="text-sm text-[#e6edf3] leading-relaxed">{feature.talkingPoint}</p>
        </div>
      </div>
    </div>
  );
}
