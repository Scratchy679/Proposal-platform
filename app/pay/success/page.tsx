import { getAdminClient } from '@/lib/supabase/admin'
import { getStripe } from '@/lib/stripe'
import { ConfettiSuccess } from '@/components/proposal/ConfettiSuccess'
import type { ProposalRow } from '@/types/database'

export default async function PaySuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; proposal_id?: string }>
}) {
  const { session_id, proposal_id } = await searchParams

  if (session_id && proposal_id) {
    try {
      const stripe = getStripe()
      const session = await stripe.checkout.sessions.retrieve(session_id)

      if (session.payment_status === 'paid') {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const admin = getAdminClient() as any

        // Check current status before updating (idempotent)
        const { data: proposal } = await admin
          .from('proposals')
          .select('status')
          .eq('id', proposal_id)
          .single() as { data: Pick<ProposalRow, 'status'> | null }

        if (proposal && proposal.status !== 'paid') {
          await admin
            .from('proposals')
            .update({
              status: 'paid',
              paid_at: new Date().toISOString(),
              stripe_session_id: session_id,
            })
            .eq('id', proposal_id)
        }
      }
    } catch {
      // Non-fatal — webhook will also handle this
    }
  }

  return <ConfettiSuccess />
}
