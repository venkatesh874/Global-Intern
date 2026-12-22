import type { DeadlineUrgency } from '@globalintern/shared';

export const URGENCY_STYLES: Record<DeadlineUrgency, string> = {
    urgent: 'bg-[#FF5A00]/15 text-[#FF8542] border-[#FF5A00]/45',
    soon: 'bg-[#F59E0B]/15 text-[#FCD34D] border-[#F59E0B]/40',
    comfortable: 'bg-[#10B981]/12 text-[#6EE7B7] border-[#10B981]/35',
    rolling: 'bg-[#27272A]/70 text-[#A1A1AA] border-[#3F3F46]',
    passed: 'bg-[#18181B] text-[#71717A] border-[#27272A]'
};
