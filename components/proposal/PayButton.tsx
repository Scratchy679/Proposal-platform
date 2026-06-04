'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Loader2, Lock } from 'lucide-react'
import { formatCurrency } from '@/lib/money'

interface PayButtonProps {
  proposalId: string
  amountCents: number
  currency: string
}

export function PayButton({ proposalId, amountCents, currency }: PayButtonProps) {
  const [loading, setLoading] = useState(false)

  async function handlePay() {
    setLoading(true)
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ proposalId }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.error ?? 'Failed to start checkout')
      window.location.href = data.data.url
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Payment failed to start')
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[10px] font-semibold tracking-widest uppercase text-stone-400 mb-1">Payment</p>
        <p className="text-sm text-stone-600">Proposal signed. Complete your payment below to get started.</p>
      </div>

      <button
        onClick={handlePay}
        disabled={loading}
        className="w-full flex items-center justify-center gap-3 bg-stone-900 hover:bg-black text-white font-bold py-4 px-8 text-base transition-colors disabled:opacity-50"
      >
        {loading ? (
          <><Loader2 className="w-5 h-5 animate-spin" /> Redirecting…</>
        ) : (
          `Pay ${formatCurrency(amountCents, currency)}`
        )}
      </button>

      <div className="flex items-center gap-1.5 text-[10px] text-stone-400">
        <Lock className="w-3 h-3" />
        Secured by Stripe · SSL encrypted
      </div>
    </div>
  )
}
