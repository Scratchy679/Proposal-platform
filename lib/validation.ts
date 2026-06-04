import { z } from 'zod'

export const createProposalSchema = z.object({
  title: z.string().min(1).max(200),
  clientName: z.string().min(1).max(200),
  clientEmail: z.string().email(),
  amountCents: z.number().int().min(0),
  currency: z.string().length(3).default('usd'),
  description: z.string().min(10).max(2000),
})

export const updateProposalSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  content: z.string().optional(),
})

export const generateProposalSchema = z.object({
  description: z.string().min(10).max(2000),
  title: z.string().min(1).max(200),
  clientName: z.string().min(1).max(200),
  clientEmail: z.string().email(),
  amountCents: z.number().int().min(0),
  currency: z.string().length(3).default('usd'),
})

export const signProposalSchema = z.object({
  signatureData: z.string().min(1),
})

export type CreateProposalInput = z.infer<typeof createProposalSchema>
export type UpdateProposalInput = z.infer<typeof updateProposalSchema>
export type GenerateProposalInput = z.infer<typeof generateProposalSchema>
export type SignProposalInput = z.infer<typeof signProposalSchema>
