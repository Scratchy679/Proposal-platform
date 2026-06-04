import { formatCurrency } from '@/lib/money'
import type { PublicProposal } from '@/types/proposal'

export function ProposalView({ proposal }: { proposal: PublicProposal }) {
  return (
    <article>
      {/* Header */}
      <div className="mb-10 pb-8 border-b border-slate-200">
        <h1 className="text-3xl sm:text-4xl font-bold text-brand-900 mb-3">{proposal.title}</h1>
        <div className="flex flex-wrap items-center gap-4 text-slate-600">
          <div>
            <span className="text-sm text-slate-400">Prepared for</span>
            <p className="font-semibold">{proposal.clientName}</p>
          </div>
          <div className="w-px h-8 bg-slate-200 hidden sm:block" />
          <div>
            <span className="text-sm text-slate-400">Investment</span>
            <p className="font-bold text-brand-700 text-xl">
              {formatCurrency(proposal.amountCents, proposal.currency)}
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div
        className="proposal-content"
        dangerouslySetInnerHTML={{ __html: proposal.content }}
      />
    </article>
  )
}
