import type { ProposalStatus } from '@/types/proposal'
import { clsx } from 'clsx'

const STATUS_CONFIG: Record<ProposalStatus, { label: string; className: string }> = {
  draft:  { label: 'Draft',  className: 'bg-slate-100 text-slate-600' },
  sent:   { label: 'Sent',   className: 'bg-blue-100 text-blue-700' },
  signed: { label: 'Signed', className: 'bg-amber-100 text-amber-700' },
  paid:   { label: 'Paid',   className: 'bg-green-100 text-green-700' },
}

export function StatusBadge({ status }: { status: ProposalStatus }) {
  const { label, className } = STATUS_CONFIG[status]
  return (
    <span className={clsx('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', className)}>
      {label}
    </span>
  )
}
