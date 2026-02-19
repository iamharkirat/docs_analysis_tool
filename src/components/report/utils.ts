import type { FeatureRow } from '@/lib/data/storage';
import type { FeatureStatus } from '@/lib/features';

/** Returns the status to display — override takes precedence over detected status. */
export function effectiveStatus(row: FeatureRow): FeatureStatus {
  return row.overridden && row.overrideValue ? row.overrideValue : row.status;
}
