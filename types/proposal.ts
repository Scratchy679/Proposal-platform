export type ProposalStatus = 'draft' | 'sent' | 'signed' | 'paid'

export interface Proposal {
  id: string
  userId: string
  title: string
  clientName: string
  clientEmail: string
  amountCents: number
  currency: string
  content: string
  status: ProposalStatus
  signatureData: string | null
  stripeSessionId: string | null
  pdfUrl: string | null
  createdAt: string
  updatedAt: string
  signedAt: string | null
  paidAt: string | null
}

export interface PublicProposal {
  id: string
  title: string
  clientName: string
  amountCents: number
  currency: string
  content: string
  status: ProposalStatus
}
