import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getAdminClient } from '@/lib/supabase/admin'
import { ProposalClientActions } from './ProposalClientActions'
import type { PublicProposal } from '@/types/proposal'
import type { PublicProposalRpcRow, ProposalRow } from '@/types/database'
import { formatCurrency } from '@/lib/money'

export default async function PublicProposalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .rpc('get_public_proposal', { p_id: id }) as {
      data: PublicProposalRpcRow[] | null
      error: unknown
    }

  if (error || !data || data.length === 0) notFound()

  const raw = data[0]
  const proposal: PublicProposal = {
    id: raw.id,
    title: raw.title,
    clientName: raw.client_name,
    amountCents: raw.amount_cents,
    currency: raw.currency,
    content: raw.content,
    status: raw.status,
  }

  // For signed/paid proposals, fetch the signature + dates via admin (no join needed)
  let signatureData: string | null = null
  let signedAt: string | null = null
  let paidAt: string | null = null

  if (proposal.status === 'signed' || proposal.status === 'paid') {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: extra } = await (getAdminClient() as any)
      .from('proposals')
      .select('signature_data, signed_at, paid_at')
      .eq('id', id)
      .single() as { data: Pick<ProposalRow, 'signature_data' | 'signed_at' | 'paid_at'> | null }

    if (extra) {
      signatureData = extra.signature_data
      signedAt = extra.signed_at
      paidAt = extra.paid_at
    }
  }

  const formattedAmount = formatCurrency(proposal.amountCents, proposal.currency)
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <div className="min-h-screen bg-[#f5f4f0]">
      {/* Top meta bar */}
      <div className="fixed top-0 left-0 right-0 z-10 px-10 py-4 flex items-center justify-between">
        <p className="text-[11px] tracking-wide text-stone-500 font-medium">
          Confidential &mdash; Prepared for {proposal.clientName}
        </p>
        <p className="text-[11px] tracking-wide text-stone-400">{today}</p>
      </div>

      <main className="max-w-5xl mx-auto px-10 sm:px-16 pt-24 pb-32">

        {/* Proposal content */}
        <div
          className="proposal-content"
          dangerouslySetInnerHTML={{ __html: proposal.content }}
        />

        {/* Investment summary */}
        <div className="mt-20 mb-12 border-t border-stone-300" />
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-16">
          <div>
            <p className="text-[10px] font-semibold tracking-widest text-stone-400 uppercase mb-1">Total Investment</p>
            <p className="text-5xl font-black text-stone-900 tracking-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
              {formattedAmount}
            </p>
          </div>
          <div className="text-right text-xs text-stone-400 space-y-0.5">
            <p>{proposal.clientName}</p>
            <p>{today}</p>
          </div>
        </div>

        {/* Signature block — shown once signed or paid */}
        {signatureData && (
          <div className="mb-16">
            <div className="border-t border-stone-200 pt-10">
              <p className="text-[10px] font-semibold tracking-widest uppercase text-stone-400 mb-5">
                Accepted &amp; Signed
              </p>
              <div className="flex flex-col sm:flex-row sm:items-end gap-8">
                {/* Signature image */}
                <div className="flex-1">
                  <div className="border border-stone-200 bg-white rounded-none p-4 inline-block mb-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={signatureData}
                      alt={`Signature of ${proposal.clientName}`}
                      className="h-16 max-w-xs object-contain"
                    />
                  </div>
                  <div className="border-t border-stone-400 w-56 mt-1" />
                  <p className="text-xs text-stone-600 mt-1 font-medium">{proposal.clientName}</p>
                  {signedAt && (
                    <p className="text-[11px] text-stone-400 mt-0.5">
                      Signed {new Date(signedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </p>
                  )}
                </div>

                {/* Payment confirmation */}
                {paidAt && (
                  <div className="sm:text-right">
                    <p className="text-[10px] font-semibold tracking-widest uppercase text-stone-400 mb-1">Payment</p>
                    <p className="text-sm font-semibold text-stone-800">{formattedAmount} received</p>
                    <p className="text-[11px] text-stone-400 mt-0.5">
                      {new Date(paidAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Sign / Pay actions (only shown when not yet signed/paid) */}
        <ProposalClientActions proposal={proposal} />

      </main>

      <footer className="pb-12 px-10 text-center">
        <p className="text-[10px] tracking-widest uppercase text-stone-400">
          This document is confidential &amp; intended solely for {proposal.clientName}
        </p>
      </footer>
    </div>
  )
}
