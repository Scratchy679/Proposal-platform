import 'server-only'
import { Resend } from 'resend'

let resendClient: Resend | null = null

function getClient(): Resend {
  if (!resendClient) {
    resendClient = new Resend(process.env.RESEND_API_KEY)
  }
  return resendClient
}

export async function sendSignedEmail(opts: {
  to: string
  proposalTitle: string
  clientName: string
  proposalUrl: string
}) {
  const resend = getClient()
  await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to: opts.to,
    subject: `${opts.clientName} signed "${opts.proposalTitle}"`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Your proposal was signed!</h2>
        <p><strong>${opts.clientName}</strong> has signed your proposal <em>${opts.proposalTitle}</em>.</p>
        <p>They are now being prompted to complete payment.</p>
        <p><a href="${opts.proposalUrl}" style="color: #0284c7;">View Proposal</a></p>
      </div>
    `,
  })
}

export async function sendPaidEmail(opts: {
  to: string
  proposalTitle: string
  clientName: string
  amountFormatted: string
  proposalUrl: string
}) {
  const resend = getClient()
  await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to: opts.to,
    subject: `Payment received for "${opts.proposalTitle}"`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Payment received!</h2>
        <p><strong>${opts.clientName}</strong> paid <strong>${opts.amountFormatted}</strong> for your proposal <em>${opts.proposalTitle}</em>.</p>
        <p><a href="${opts.proposalUrl}" style="color: #0284c7;">View Proposal</a></p>
      </div>
    `,
  })
}
