import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Plus, FileText } from 'lucide-react'
import { ProposalCard } from '@/components/dashboard/ProposalCard'
import type { Proposal } from '@/types/proposal'
import type { ProposalRow } from '@/types/database'

function rowToProposal(row: ProposalRow): Proposal {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    clientName: row.client_name,
    clientEmail: row.client_email,
    amountCents: row.amount_cents,
    currency: row.currency,
    content: row.content,
    status: row.status,
    signatureData: row.signature_data,
    stripeSessionId: row.stripe_session_id,
    pdfUrl: row.pdf_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    signedAt: row.signed_at,
    paidAt: row.paid_at,
  }
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: rows } = await (supabase as any)
    .from('proposals')
    .select('*')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false })

  const proposals: Proposal[] = (rows ?? []).map(rowToProposal)

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Proposals</h1>
          <p className="text-slate-500 mt-1">Manage and track your client proposals</p>
        </div>
        <Link
          href="/proposals/new"
          className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Proposal
        </Link>
      </div>

      {proposals.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-100 shadow-sm">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-700 mb-2">No proposals yet</h3>
          <p className="text-slate-400 mb-6">Create your first AI-powered proposal in seconds.</p>
          <Link
            href="/proposals/new"
            className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-6 py-3 rounded-xl transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Proposal
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {proposals.map(p => (
            <ProposalCard key={p.id} proposal={p} />
          ))}
        </div>
      )}
    </div>
  )
}
