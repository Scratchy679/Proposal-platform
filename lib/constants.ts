function requireEnv(key: string): string {
  const value = process.env[key]
  if (!value) throw new Error(`Missing required environment variable: ${key}`)
  return value
}

export const env = {
  get supabaseUrl() { return requireEnv('NEXT_PUBLIC_SUPABASE_URL') },
  get supabaseAnonKey() { return requireEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY') },
  get supabaseServiceRoleKey() { return requireEnv('SUPABASE_SERVICE_ROLE_KEY') },
  get anthropicApiKey() { return requireEnv('ANTHROPIC_API_KEY') },
  get anthropicModel() { return process.env.ANTHROPIC_MODEL ?? 'claude-opus-4-20250514' },
  get stripeSecretKey() { return requireEnv('STRIPE_SECRET_KEY') },
  get stripeWebhookSecret() { return requireEnv('STRIPE_WEBHOOK_SECRET') },
  get resendApiKey() { return requireEnv('RESEND_API_KEY') },
  get resendFromEmail() { return requireEnv('RESEND_FROM_EMAIL') },
  get appUrl() { return requireEnv('NEXT_PUBLIC_APP_URL') },
}

export const PROPOSAL_STATUS = {
  DRAFT: 'draft',
  SENT: 'sent',
  SIGNED: 'signed',
  PAID: 'paid',
} as const

export const MAX_PROPOSAL_DESCRIPTION_LENGTH = 2000
export const PDF_BUCKET = 'proposal-pdfs'
