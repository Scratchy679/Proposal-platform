'use client'

import { useRef, useState } from 'react'
import SignatureCanvas from 'react-signature-canvas'
import { Loader2, RotateCcw, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'

interface SignaturePadProps {
  proposalId: string
  onSigned: () => void
}

export function SignaturePad({ proposalId, onSigned }: SignaturePadProps) {
  const sigRef = useRef<SignatureCanvas>(null)
  const [loading, setLoading] = useState(false)
  const [signed, setSigned] = useState(false)

  function handleClear() {
    sigRef.current?.clear()
  }

  async function handleSign() {
    if (!sigRef.current || sigRef.current.isEmpty()) {
      toast.error('Please draw your signature above')
      return
    }
    setLoading(true)
    try {
      const signatureData = sigRef.current.toDataURL('image/png')
      const res = await fetch(`/api/proposals/${proposalId}/sign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ signatureData }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.error ?? 'Failed to sign')
      setSigned(true)
      onSigned()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Signing failed. Please try again.')
      setLoading(false)
    }
  }

  if (signed) {
    return (
      <div className="flex items-center gap-2 text-stone-700 text-sm">
        <CheckCircle2 className="w-4 h-4" />
        Signed. Proceeding to payment…
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <p className="text-[10px] font-semibold tracking-widest uppercase text-stone-400">Your Signature</p>

      <div className="border border-stone-300 rounded-none bg-white overflow-hidden">
        <SignatureCanvas
          ref={sigRef}
          canvasProps={{
            width: 700,
            height: 130,
            className: 'w-full',
            style: { maxWidth: '100%', height: '130px', display: 'block' },
          }}
          backgroundColor="rgb(255,255,255)"
          penColor="#0a0a0a"
        />
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={handleClear}
          disabled={loading}
          className="flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-800 transition-colors disabled:opacity-40"
        >
          <RotateCcw className="w-3 h-3" />
          Clear
        </button>
        <button
          type="button"
          onClick={handleSign}
          disabled={loading}
          className="flex-1 flex items-center justify-center gap-2 bg-stone-900 hover:bg-black text-white text-sm font-semibold py-3 px-6 transition-colors disabled:opacity-50"
        >
          {loading ? (
            <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</>
          ) : (
            'Sign & Continue to Payment'
          )}
        </button>
      </div>

      <p className="text-[10px] text-stone-400">
        By signing you agree to the terms outlined in this proposal.
      </p>
    </div>
  )
}
