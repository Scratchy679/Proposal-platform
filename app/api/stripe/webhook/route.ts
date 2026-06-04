import { NextRequest, NextResponse } from 'next/server'
import { getAdminClient } from '@/lib/supabase/admin'
import { getStripe } from '@/lib/stripe'
import { sendPaidEmail } from '@/lib/resend'
import { formatCurrency } from '@/lib/money'
import type { ProposalRow } from '@/types/database'
import type Stripe from 'stripe'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const rawBody = await req.text()
  const sig = req.headers.get('stripe-signature')

  if (!sig) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
  }

  let event: Stripe.Event
  try {
    const stripe = getStripe()
    event = stripe.webhooks.constructEvent(rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return NextResponse.json({ error: 'Webhook signature verification failed' }, { status: 400 })
  }

  if (event.type !== 'checkout.session.completed') {
    return NextResponse.json({ received: true })
  }

  const session = event.data.object as Stripe.Checkout.Session
  const proposalId = session.metadata?.proposalId
  if (!proposalId) return NextResponse.json({ received: true })

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const admin = getAdminClient() as any

  // Idempotency check
  const { data: existing } = await admin
    .from('proposals')
    .select('id, status')
    .eq('stripe_session_id', session.id)
    .single() as { data: Pick<ProposalRow, 'id' | 'status'> | null }

  if (existing?.status === 'paid') {
    return NextResponse.json({ received: true })
  }

  // Mark as paid
  const { data: proposal } = await admin
    .from('proposals')
    .update({ status: 'paid', paid_at: new Date().toISOString() })
    .eq('id', proposalId)
    .select('*')
    .single() as { data: ProposalRow | null }

  if (!proposal) return NextResponse.json({ received: true })

  // Get creator email via auth admin API
  try {
    const { data: userData } = await getAdminClient().auth.admin.getUserById(proposal.user_id)
    const creatorEmail = userData?.user?.email
    if (creatorEmail) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ''
      await sendPaidEmail({
        to: creatorEmail,
        proposalTitle: proposal.title,
        clientName: proposal.client_name,
        amountFormatted: formatCurrency(proposal.amount_cents, proposal.currency),
        proposalUrl: `${appUrl}/proposals/${proposalId}`,
      }).catch(() => {})
    }
  } catch {
    // Email failure is non-fatal
  }

  return NextResponse.json({ received: true })
}
