'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import dynamic from 'next/dynamic'
import { Send, Save, Loader2, ExternalLink } from 'lucide-react'

const TipTapEditor = dynamic(
  () => import('@/components/editor/TipTapEditor').then(m => m.TipTapEditor),
  { ssr: false, loading: () => <div className="h-96 bg-slate-50 rounded-xl animate-pulse" /> }
)

interface ProposalEditorProps {
  proposal: {
    id: string
    title: string
    content: string
    client_name: string
    client_email: string
  }
}

export function ProposalEditor({ proposal }: ProposalEditorProps) {
  const router = useRouter()
  const [content, setContent] = useState(proposal.content)
  const [saving, setSaving] = useState(false)
  const [sending, setSending] = useState(false)

  const handleChange = useCallback((html: string) => {
    setContent(html)
  }, [])

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch(`/api/proposals/${proposal.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error)
      toast.success('Saved')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  async function handleSend() {
    // Auto-save first
    setSending(true)
    try {
      await fetch(`/api/proposals/${proposal.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })

      const res = await fetch(`/api/proposals/${proposal.id}/send`, { method: 'POST' })
      const data = await res.json()
      if (!data.success) throw new Error(data.error)

      toast.success('Proposal sent!')
      // Open the public client-facing URL in a new tab
      window.open(`/proposals/${proposal.id}`, '_blank', 'noopener,noreferrer')
      router.push('/dashboard')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Send failed')
      setSending(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-800 flex items-center gap-2">
        <ExternalLink className="w-4 h-4 flex-shrink-0" />
        This will be sent to <strong>{proposal.client_email}</strong> ({proposal.client_name}) as a public link.
      </div>

      <TipTapEditor content={content} onChange={handleChange} />

      <div className="flex items-center gap-3 justify-end">
        <button
          onClick={handleSave}
          disabled={saving || sending}
          className="flex items-center gap-2 border border-slate-200 text-slate-700 px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Draft
        </button>
        <button
          onClick={handleSend}
          disabled={saving || sending}
          className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50"
        >
          {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          Send to Client
        </button>
      </div>
    </div>
  )
}
