import { apiRequest } from '@/lib/api'
import type {
  ChangedOut,
  EmailIn,
  LoginIn,
  MeOut,
  PasswordIn,
  RegisterIn,
  ResetIn,
  ResetOut,
  SentOut,
  TokenIn,
  TokenOut,
  VerifiedOut,
} from '@/types/api'

const post = <T>(path: string, body: unknown, auth = false) =>
  apiRequest<T>(path, { method: 'POST', body, auth })

/** Account endpoints (backend: api/server.py). Login calls never send the old token. */
export const authApi = {
  register: (body: RegisterIn) => post<TokenOut>('/auth/register', body),
  login: (body: LoginIn) => post<TokenOut>('/auth/login', body),
  me: (signal?: AbortSignal) => apiRequest<MeOut>('/auth/me', { signal }),
  /** always answers {sent: true}, whether or not the email has an account */
  forgotPassword: (body: EmailIn) => post<SentOut>('/auth/forgot', body),
  resetPassword: (body: ResetIn) => post<ResetOut>('/auth/reset', body),
  verifyEmail: (body: TokenIn) => post<VerifiedOut>('/auth/verify', body),
  resendVerification: (body: EmailIn) => post<SentOut>('/auth/resend', body),
  changePassword: (body: PasswordIn) => post<ChangedOut>('/auth/password', body, true),
}
