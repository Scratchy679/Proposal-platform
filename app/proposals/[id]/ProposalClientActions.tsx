'use client'

import { useState } from 'react'
import { SignaturePad } from '@/components/proposal/SignaturePad'
import { PayButton } from '@/components/proposal/PayButton'
import type { PublicProposal } from '@/types/proposal'

export function ProposalClientActions({ proposal }: { proposal: PublicProposal }) {
  // Track the status as it changes within this page session
  const [currentStatus, setCurrentStatus] = useState(proposal.status)
  // Track whether signing happened in THIS session (vs page loaded already-signed)
  const [justSigned, setJustSigned] = useState(false)

  function handleSigned() {
    setJustSigned(true)
    setCurrentStatus('signed')
  }

  // Page loaded already signed or paid — signature block in page handles display
  if ((currentStatus === 'signed' && !justSigned) || currentStatus === 'paid') {
    return null
  }

  // Just signed in this session — show the pay button
  if (currentStatus === 'signed' && justSigned) {
    return (
      <PayButton
        proposalId={proposal.id}
        amountCents={proposal.amountCents}
        currency={proposal.currency}
      />
    )
  }

  // Awaiting signature
  if (currentStatus === 'sent') {
    return (
      <div className="space-y-8">
        <div>
          <h2
            className="text-2xl font-black text-stone-900 mb-2"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Ready to move forward?
          </h2>
          <p className="text-sm text-stone-500">
            Sign below to accept this proposal, then complete your payment to get started.
          </p>
        </div>
        <SignaturePad
          proposalId={proposal.id}
          onSigned={handleSigned}
        />
      </div>
    )
  }

  return null
}
