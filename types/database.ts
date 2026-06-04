export type ProposalStatusDb = 'draft' | 'sent' | 'signed' | 'paid'

export interface ProposalRow {
  id: string
  user_id: string
  title: string
  client_name: string
  client_email: string
  amount_cents: number
  currency: string
  content: string
  status: ProposalStatusDb
  signature_data: string | null
  stripe_session_id: string | null
  pdf_url: string | null
  created_at: string
  updated_at: string
  signed_at: string | null
  paid_at: string | null
}

export type ProposalInsert = {
  id?: string
  user_id: string
  title: string
  client_name: string
  client_email: string
  amount_cents: number
  currency?: string
  content?: string
  status?: ProposalStatusDb
  signature_data?: string | null
  stripe_session_id?: string | null
  pdf_url?: string | null
  created_at?: string
  updated_at?: string
  signed_at?: string | null
  paid_at?: string | null
}

export type ProposalUpdate = {
  id?: string
  user_id?: string
  title?: string
  client_name?: string
  client_email?: string
  amount_cents?: number
  currency?: string
  content?: string
  status?: ProposalStatusDb
  signature_data?: string | null
  stripe_session_id?: string | null
  pdf_url?: string | null
  created_at?: string
  updated_at?: string
  signed_at?: string | null
  paid_at?: string | null
}

export type PublicProposalRpcRow = {
  id: string
  title: string
  client_name: string
  amount_cents: number
  currency: string
  content: string
  status: ProposalStatusDb
}

export interface Database {
  public: {
    Tables: {
      proposals: {
        Row: ProposalRow
        Insert: ProposalInsert
        Update: ProposalUpdate
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: {
      get_public_proposal: {
        Args: { p_id: string }
        Returns: PublicProposalRpcRow[]
      }
    }
    Enums: {
      proposal_status: ProposalStatusDb
    }
    CompositeTypes: { [_ in never]: never }
  }
}
