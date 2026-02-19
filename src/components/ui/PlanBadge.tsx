export function PlanBadge({ plan }: { plan: string }) {
  const cls =
    plan === 'Enterprise' ? 'badge-enterprise'
    : plan === 'Pro'      ? 'badge-pro'
    : 'badge-hobby';
  return <span className={cls}>{plan}</span>;
}
