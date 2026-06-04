import { NextRequest, NextResponse } from 'next/server'
import { getAdminClient } from '@/lib/supabase/admin'
import { getStripe } from '@/lib/stripe'
import { ok, err } from '@/lib/api-response'
import { AppError, toHttpResponse } from '@/lib/errors'
import type { ProposalRow } from '@/types/database'
import { z } from 'zod'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const schema = z.object({ proposalId: z.string().uuid() })

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) throw new AppError('Invalid request', 400)

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const admin = getAdminClient() as any
    const stripe = getStripe()
    const appUrl = process.env.NEXT_PUBLIC_APP_URL!

    const { data: proposal, error } = await admin
      .from('proposals')
      .select('id, title, client_name, client_email, amount_cents, currency, status')
      .eq('id', parsed.data.proposalId)
      .eq('status', 'signed')
      .single() as { data: Pick<ProposalRow, 'id' | 'title' | 'client_name' | 'client_email' | 'amount_cents' | 'currency' | 'status'> | null; error: unknown }

    if (error || !proposal) throw new AppError('Proposal not found or not signed', 404)

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      customer_email: proposal.client_email,
      line_items: [
        {
          price_data: {
            currency: proposal.currency,
            unit_amount: proposal.amount_cents,
            product_data: { name: proposal.title },
          },
          quantity: 1,
        },
      ],
      metadata: { proposalId: proposal.id },
      success_url: `${appUrl}/pay/success?session_id={CHECKOUT_SESSION_ID}&proposal_id=${proposal.id}`,
      cancel_url: `${appUrl}/proposals/${proposal.id}`,
    })

    await admin
      .from('proposals')
      .update({ stripe_session_id: session.id })
      .eq('id', proposal.id)

    return NextResponse.json(ok({ url: session.url }))
  } catch (error) {
    const { message, status } = toHttpResponse(error)
    return NextResponse.json(err(message), { status })
  }
}
