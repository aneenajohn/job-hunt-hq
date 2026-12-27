import { REFERRAL_STAGE_LABELS, type ReferralStage } from "@/lib/domain/types";

const COLORS: Record<ReferralStage, string> = {
  identified: "bg-zinc-100 text-zinc-700",
  asked: "bg-amber-100 text-amber-800",
  waiting: "bg-amber-100 text-amber-800",
  referred: "bg-emerald-100 text-emerald-800",
  replied: "bg-sky-100 text-sky-800",
  closed: "bg-zinc-100 text-zinc-500",
};

export function ReferralBadge({ stage }: { stage: ReferralStage }) {
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${COLORS[stage]}`}>
      Referral: {REFERRAL_STAGE_LABELS[stage]}
    </span>
  );
}
