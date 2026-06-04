'use client'

import { useEffect } from 'react'
import confetti from 'canvas-confetti'
import { CheckCircle2, PartyPopper } from 'lucide-react'

export function ConfettiSuccess() {
  useEffect(() => {
    const end = Date.now() + 3 * 1000

    const colors = ['#0284c7', '#0ea5e9', '#38bdf8', '#22c55e', '#86efac']

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors,
      })
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors,
      })

      if (Date.now() < end) requestAnimationFrame(frame)
    }

    requestAnimationFrame(frame)
  }, [])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4 bg-gradient-to-b from-green-50 to-white">
      <PartyPopper className="w-16 h-16 text-green-500 mb-6" />
      <CheckCircle2 className="w-20 h-20 text-green-500 mb-6" />
      <h1 className="text-4xl font-bold text-slate-900 mb-4">You&rsquo;re all set! 🎉</h1>
      <p className="text-xl text-slate-600 max-w-md">
        Thank you! Your payment was received and the proposal has been signed. We&rsquo;ll be in touch soon.
      </p>
    </div>
  )
}
