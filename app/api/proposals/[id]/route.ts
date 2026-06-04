import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { updateProposalSchema } from '@/lib/validation'
import { ok, err } from '@/lib/api-response'
import { AppError, toHttpResponse } from '@/lib/errors'
import DOMPurify from 'isomorphic-dompurify'

export const runtime = 'nodejs'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new AppError('Unauthorized', 401)

    const body = await req.json()
    const parsed = updateProposalSchema.safeParse(body)
    if (!parsed.success) throw new AppError(parsed.error.issues[0].message, 400)

    const updates: Record<string, unknown> = {}
    if (parsed.data.title !== undefined) updates.title = parsed.data.title
    if (parsed.data.content !== undefined) {
      updates.content = DOMPurify.sanitize(parsed.data.content, {
        ALLOWED_TAGS: ['h1', 'h2', 'h3', 'p', 'strong', 'em', 'ul', 'ol', 'li', 'br', 'b', 'i'],
        ALLOWED_ATTR: [],
      })
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('proposals')
      .update(updates)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) throw new AppError(error.message)
    if (!data) throw new AppError('Proposal not found', 404)

    return NextResponse.json(ok(data))
  } catch (error) {
    const { message, status } = toHttpResponse(error)
    return NextResponse.json(err(message), { status })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new AppError('Unauthorized', 401)

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any)
      .from('proposals')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) throw new AppError(error.message)

    return NextResponse.json(ok(null))
  } catch (error) {
    const { message, status } = toHttpResponse(error)
    return NextResponse.json(err(message), { status })
  }
}
