import { NewProposalForm } from '@/components/proposal-form/NewProposalForm'

export default function NewProposalPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">New Proposal</h1>
        <p className="text-slate-500 mt-1">Fill in the details and let AI generate your proposal.</p>
      </div>
      <NewProposalForm />
    </div>
  )
}
