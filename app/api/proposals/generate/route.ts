import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateProposal } from '@/lib/anthropic'
import { generateProposalSchema } from '@/lib/validation'
import { ok, err } from '@/lib/api-response'
import { AppError, toHttpResponse } from '@/lib/errors'
import DOMPurify from 'isomorphic-dompurify'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const RATE_LIMIT_MAP = new Map<string, { count: number; reset: number }>()
const RATE_LIMIT_MAX = 5
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000

function checkRateLimit(userId: string): boolean {
  const now = Date.now()
  const entry = RATE_LIMIT_MAP.get(userId)
  if (!entry || now > entry.reset) {
    RATE_LIMIT_MAP.set(userId, { count: 1, reset: now + RATE_LIMIT_WINDOW_MS })
    return true
  }
  if (entry.count >= RATE_LIMIT_MAX) return false
  entry.count++
  return true
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new AppError('Unauthorized', 401)

    if (!checkRateLimit(user.id)) {
      throw new AppError('Rate limit exceeded. Max 5 proposals per hour.', 429)
    }

    const body = await req.json()
    const parsed = generateProposalSchema.safeParse(body)
    if (!parsed.success) {
      throw new AppError(parsed.error.issues[0].message, 400)
    }

    const { title, clientName, clientEmail, amountCents, currency, description } = parsed.data

    const rawHtml = await generateProposal({ title, clientName, amountCents, currency, description })
    const cleanHtml = DOMPurify.sanitize(rawHtml, {
      ALLOWED_TAGS: ['h1', 'h2', 'h3', 'p', 'strong', 'em', 'ul', 'ol', 'li', 'br', 'b', 'i'],
      ALLOWED_ATTR: [],
    })

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: proposal, error } = await (supabase as any)
      .from('proposals')
      .insert({
        user_id: user.id,
        title,
        client_name: clientName,
        client_email: clientEmail,
        amount_cents: amountCents,
        currency,
        content: cleanHtml,
        status: 'draft',
      })
      .select()
      .single()

    if (error) throw new AppError(error.message)

    return NextResponse.json(ok(proposal))
  } catch (error) {
    const { message, status } = toHttpResponse(error)
    return NextResponse.json(err(message), { status })
  }
}
