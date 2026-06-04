import 'server-only'
import Anthropic from '@anthropic-ai/sdk'
import { PROPOSAL_TEMPLATE } from './template'

let client: Anthropic | null = null

function getClient(): Anthropic {
  if (!client) {
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  }
  return client
}

interface ProposalContext {
  title: string
  clientName: string
  amountCents: number
  currency: string
  description: string
}

export async function generateProposal(ctx: ProposalContext): Promise<string> {
  const anthropic = getClient()

  const userMessage = `
Client Name: ${ctx.clientName}
Project Title: ${ctx.title}
Project Budget: ${(ctx.amountCents / 100).toLocaleString('en-US', { style: 'currency', currency: ctx.currency })}

Project Description:
${ctx.description}

Generate the full proposal HTML now. Return ONLY the HTML content — no markdown, no code fences, no explanation.
`.trim()

  try {
    const message = await anthropic.messages.create({
      model: process.env.ANTHROPIC_MODEL ?? 'claude-sonnet-4-5',
      max_tokens: 4096,
      system: PROPOSAL_TEMPLATE,
      messages: [{ role: 'user', content: userMessage }],
    })

    const content = message.content[0]
    if (content.type !== 'text') throw new Error('Unexpected response type from Claude')

    return content.text
  } catch (error: unknown) {
    if (error && typeof error === 'object' && 'status' in error) {
      const apiError = error as { status: number; error?: { error?: { message?: string } } }
      if (apiError.status === 400 || apiError.status === 402) {
        const msg = apiError.error?.error?.message ?? ''
        if (msg.toLowerCase().includes('credit')) {
          throw new Error('Anthropic API credits are depleted. Please add credits at console.anthropic.com/settings/billing.')
        }
      }
    }
    throw error
  }
}
