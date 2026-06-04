'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { AmountInput } from './AmountInput'
import { Sparkles, Loader2 } from 'lucide-react'

export function NewProposalForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: '',
    clientName: '',
    clientEmail: '',
    amountCents: 0,
    description: '',
  })

  function update(field: string, value: string | number) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (form.amountCents === 0) {
      toast.error('Please enter a project amount')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/proposals/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()

      if (!res.ok || !data.success) {
        throw new Error(data.error ?? 'Failed to generate proposal')
      }

      router.push(`/proposals/${data.data.id}/edit`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Something went wrong')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 space-y-6">
      <div className="grid sm:grid-cols-2 gap-6">
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1">Proposal Title</label>
          <input
            type="text"
            value={form.title}
            onChange={e => update('title', e.target.value)}
            required
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            placeholder="e.g. Website Redesign for Acme Corp"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Client Name</label>
          <input
            type="text"
            value={form.clientName}
            onChange={e => update('clientName', e.target.value)}
            required
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            placeholder="Jane Smith"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Client Email</label>
          <input
            type="email"
            value={form.clientEmail}
            onChange={e => update('clientEmail', e.target.value)}
            required
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            placeholder="jane@client.com"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1">Project Amount (USD)</label>
          <AmountInput
            valueCents={form.amountCents}
            onChange={cents => update('amountCents', cents)}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Describe your project
          <span className="text-slate-400 font-normal ml-2">(1-2 paragraphs)</span>
        </label>
        <textarea
          value={form.description}
          onChange={e => update('description', e.target.value)}
          required
          minLength={10}
          maxLength={2000}
          rows={6}
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
          placeholder="Describe what you will build, deliver, or provide. Include the project goals, key deliverables, and anything specific about your approach…"
        />
        <p className="text-xs text-slate-400 mt-1 text-right">{form.description.length}/2000</p>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3 rounded-xl transition-colors disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Generating with AI…
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            Generate Proposal
          </>
        )}
      </button>
    </form>
  )
}
