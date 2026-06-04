import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ProposalEditor } from '@/components/proposal/ProposalEditor'
import type { ProposalRow } from '@/types/database'

export default async function EditProposalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: proposal } = await (supabase as any)
    .from('proposals')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single() as { data: ProposalRow | null }

  if (!proposal) notFound()
  if (proposal.status !== 'draft') redirect(`/proposals/${id}`)

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">{proposal.title}</h1>
        <p className="text-slate-500 mt-1">Review and edit the AI-generated proposal, then send it to your client.</p>
      </div>
      <ProposalEditor
        proposal={{
          id: proposal.id,
          title: proposal.title,
          content: proposal.content,
          client_name: proposal.client_name,
          client_email: proposal.client_email,
        }}
      />
    </div>
  )
}
