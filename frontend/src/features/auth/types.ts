export type AuthField = 'email' | 'password' | 'confirm'

/** What every auth form action returns (useActionState). */
export interface AuthFormState {
  status: 'idle' | 'error' | 'success'
  /** message for the whole form (alert above the fields) */
  message?: string
  fieldErrors?: Partial<Record<AuthField, string>>
  /** typed values to keep after React resets the form */
  values?: { email?: string }
  /** dev only (RECIPE_DEV_MAIL=1): the confirm / reset link the server would have emailed */
  devLink?: string | null
  /** login was refused because the email is not confirmed yet */
  needsVerification?: boolean
}

export const idleState: AuthFormState = { status: 'idle' }
