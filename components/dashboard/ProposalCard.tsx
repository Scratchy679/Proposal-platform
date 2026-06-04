import Link from 'next/link'
import { formatCurrency } from '@/lib/money'
import { StatusBadge } from './StatusBadge'
import type { Proposal } from '@/types/proposal'
import { ArrowRight, User } from 'lucide-react'

export function ProposalCard({ proposal }: { proposal: Proposal }) {
  const href =
    proposal.status === 'draft'  ? `/proposals/${proposal.id}/edit`
    : proposal.status === 'sent' ? `/proposals/${proposal.id}`
    : `/proposals/${proposal.id}/view`

  return (
    <Link
      href={href}
      className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 hover:shadow-md hover:border-brand-100 transition-all group"
    >
      <div className="flex items-start justify-between mb-3">
        <StatusBadge status={proposal.status} />
        <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-brand-500 transition-colors" />
      </div>

      <h3 className="font-semibold text-slate-900 mb-1 line-clamp-2">{proposal.title}</h3>

      <div className="flex items-center gap-1 text-sm text-slate-500 mb-3">
        <User className="w-3.5 h-3.5" />
        {proposal.clientName}
      </div>

      <div className="text-lg font-bold text-brand-700">
        {formatCurrency(proposal.amountCents, proposal.currency)}
      </div>

      <div className="mt-3 text-xs text-slate-400">
        {new Date(proposal.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
      </div>
    </Link>
  )
}
