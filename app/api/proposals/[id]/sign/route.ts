import { NextRequest, NextResponse } from 'next/server'
import { getAdminClient } from '@/lib/supabase/admin'
import { renderProposalPdf } from '@/lib/pdf/render-pdf'
import { sendSignedEmail } from '@/lib/resend'
import { signProposalSchema } from '@/lib/validation'
import { ok, err } from '@/lib/api-response'
import { AppError, toHttpResponse } from '@/lib/errors'
import { PDF_BUCKET } from '@/lib/constants'
import type { ProposalRow } from '@/types/database'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const admin = getAdminClient() as any

    // Fetch proposal (no auth.users join — query that separately)
    const { data: proposal, error: fetchError } = await admin
      .from('proposals')
      .select('*')
      .eq('id', id)
      .eq('status', 'sent')
      .single() as { data: ProposalRow | null; error: unknown }

    if (fetchError || !proposal) throw new AppError('Proposal not found or not available for signing', 404)

    const body = await req.json()
    const parsed = signProposalSchema.safeParse(body)
    if (!parsed.success) throw new AppError(parsed.error.issues[0].message, 400)

    const now = new Date().toISOString()

    // Generate PDF
    const pdfBuffer = await renderProposalPdf({
      title: proposal.title,
      clientName: proposal.client_name,
      amountCents: proposal.amount_cents,
      currency: proposal.currency,
      content: proposal.content,
      signatureData: parsed.data.signatureData,
      signedAt: now,
    })

    // Upload to private Storage bucket
    const pdfPath = `${proposal.user_id}/${id}/signed-proposal.pdf`
    const { error: uploadError } = await admin.storage
      .from(PDF_BUCKET)
      .upload(pdfPath, pdfBuffer, { contentType: 'application/pdf', upsert: true })

    if (uploadError) throw new AppError(`PDF upload failed: ${uploadError.message}`)

    const { data: signedUrlData } = await admin.storage
      .from(PDF_BUCKET)
      .createSignedUrl(pdfPath, 60 * 60 * 24 * 7)

    // Update proposal status
    const { error: updateError } = await admin
      .from('proposals')
      .update({
        signature_data: parsed.data.signatureData,
        pdf_url: signedUrlData?.signedUrl ?? pdfPath,
        status: 'signed',
        signed_at: now,
      })
      .eq('id', id)

    if (updateError) throw new AppError(updateError.message)

    // Get creator email via auth admin API (avoids cross-schema join issues)
    try {
      const { data: userData } = await getAdminClient().auth.admin.getUserById(proposal.user_id)
      const creatorEmail = userData?.user?.email
      if (creatorEmail) {
        const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ''
        await sendSignedEmail({
          to: creatorEmail,
          proposalTitle: proposal.title,
          clientName: proposal.client_name,
          proposalUrl: `${appUrl}/proposals/${id}`,
        }).catch(() => {})
      }
    } catch {
      // Email failure is non-fatal
    }

    return NextResponse.json(ok({ pdfUrl: signedUrlData?.signedUrl }))
  } catch (error) {
    const { message, status } = toHttpResponse(error)
    return NextResponse.json(err(message), { status })
  }
}
