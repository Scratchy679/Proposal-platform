import 'server-only'
import React from 'react'
import { renderToBuffer } from '@react-pdf/renderer'
import { ProposalPdf } from './ProposalPdf'

interface RenderPdfOptions {
  title: string
  clientName: string
  amountCents: number
  currency: string
  content: string
  signatureData: string
  signedAt: string
}

export async function renderProposalPdf(opts: RenderPdfOptions): Promise<Buffer> {
  const element = React.createElement(ProposalPdf, opts)
  const buffer = await renderToBuffer(element)
  return Buffer.from(buffer)
}
