import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { formatCurrency } from '@/lib/money'
import { StatusBadge } from '@/components/dashboard/StatusBadge'
import { CopyLinkButton } from '@/components/proposal/CopyLinkButton'
import type { ProposalRow } from '@/types/database'
import { ArrowLeft, FileDown, Calendar, User, DollarSign } from 'lucide-react'
import Link from 'next/link'

export default async function ProposalViewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: proposal } = await (supabase as any)
    .from('proposals')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single() as { data: ProposalRow | null }

  if (!proposal) notFound()
  if (proposal.status === 'draft') redirect(`/proposals/${id}/edit`)

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ''
  const publicUrl = `${appUrl}/proposals/${id}`

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <Link href="/dashboard" className="flex items-center gap-2 text-slate-500 hover:text-slate-800 text-sm transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to dashboard
        </Link>
        <StatusBadge status={proposal.status} />
      </div>

      {/* Proposal title + meta */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 mb-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-4">{proposal.title}</h1>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="flex items-start gap-2">
            <User className="w-4 h-4 text-slate-400 mt-0.5" />
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wide">Client</p>
              <p className="text-sm font-medium text-slate-800">{proposal.client_name}</p>
              <p className="text-xs text-slate-500">{proposal.client_email}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <DollarSign className="w-4 h-4 text-slate-400 mt-0.5" />
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wide">Amount</p>
              <p className="text-sm font-semibold text-brand-700">{formatCurrency(proposal.amount_cents, proposal.currency)}</p>
            </div>
          </div>
          {proposal.signed_at && (
            <div className="flex items-start gap-2">
              <Calendar className="w-4 h-4 text-slate-400 mt-0.5" />
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wide">Signed</p>
                <p className="text-sm font-medium text-slate-800">
                  {new Date(proposal.signed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
            </div>
          )}
          {proposal.paid_at && (
            <div className="flex items-start gap-2">
              <Calendar className="w-4 h-4 text-slate-400 mt-0.5" />
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wide">Paid</p>
                <p className="text-sm font-medium text-green-700">
                  {new Date(proposal.paid_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-100">
          <CopyLinkButton url={publicUrl} />
          {proposal.pdf_url && (
            <a
              href={proposal.pdf_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 border border-slate-200 text-slate-700 px-4 py-2 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              <FileDown className="w-4 h-4" />
              Download Signed PDF
            </a>
          )}
        </div>
      </div>

      {/* Signature */}
      {proposal.signature_data && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 mb-6">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">Client Signature</p>
          <div className="border border-slate-200 rounded-xl bg-slate-50 p-4 inline-block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={proposal.signature_data} alt="Client signature" className="max-h-24 max-w-xs" />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Signed by {proposal.client_name}
            {proposal.signed_at && ` on ${new Date(proposal.signed_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`}
          </p>
        </div>
      )}

      {/* Proposal content (read-only) */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-brand-500 to-sky-300" />
        <div className="px-8 py-10">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-6">Proposal Content</p>
          <div
            className="proposal-content"
            dangerouslySetInnerHTML={{ __html: proposal.content }}
          />
        </div>
      </div>
    </div>
  )
}
