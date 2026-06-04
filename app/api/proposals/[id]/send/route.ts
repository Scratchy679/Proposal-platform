import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { ok, err } from '@/lib/api-response'
import { AppError, toHttpResponse } from '@/lib/errors'

export const runtime = 'nodejs'

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new AppError('Unauthorized', 401)

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('proposals')
      .update({ status: 'sent' })
      .eq('id', id)
      .eq('user_id', user.id)
      .eq('status', 'draft')
      .select()
      .single()

    if (error) throw new AppError(error.message)
    if (!data) throw new AppError('Proposal not found or already sent', 404)

    return NextResponse.json(ok(data))
  } catch (error) {
    const { message, status } = toHttpResponse(error)
    return NextResponse.json(err(message), { status })
  }
}
