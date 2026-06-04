import Link from 'next/link'
import { XCircle } from 'lucide-react'

export default function PayCancelPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
      <XCircle className="w-16 h-16 text-slate-300 mb-6" />
      <h1 className="text-2xl font-bold text-slate-900 mb-3">Payment cancelled</h1>
      <p className="text-slate-500 mb-6">No charge was made. You can return to the proposal and try again.</p>
      <Link href="/" className="text-brand-600 hover:underline text-sm">← Go back</Link>
    </div>
  )
}
