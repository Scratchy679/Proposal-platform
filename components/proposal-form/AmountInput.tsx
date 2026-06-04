'use client'

import { dollarsToCents, centsToDollars } from '@/lib/money'

interface AmountInputProps {
  valueCents: number
  onChange: (cents: number) => void
}

export function AmountInput({ valueCents, onChange }: AmountInputProps) {
  const dollars = valueCents > 0 ? centsToDollars(valueCents) : ''

  return (
    <div className="relative">
      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">$</span>
      <input
        type="number"
        min="0"
        step="0.01"
        value={dollars}
        onChange={e => {
          const v = parseFloat(e.target.value)
          onChange(isNaN(v) ? 0 : dollarsToCents(v))
        }}
        className="w-full rounded-xl border border-slate-200 pl-8 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        placeholder="0.00"
        required
      />
    </div>
  )
}
