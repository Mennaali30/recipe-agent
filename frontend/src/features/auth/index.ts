/**
 * Auth feature: public API (guards, session, user menu).
 * Route pages are exported separately from ./pages so they stay lazy-loaded.
 */
export { RequireAuth } from './components/RequireAuth'
export { PublicOnly } from './components/PublicOnly'
export { AuthSync } from './components/AuthSync'
export { UserMenu } from './components/UserMenu'
export { ResendVerification } from './components/ResendVerification'
export { FormAlert } from './components/FormAlert'
export { PasswordInput } from './components/PasswordInput'
export { useSession, type Session, type SessionStatus } from './hooks/useSession'
export { useAuthActions } from './hooks/useAuthActions'
export { authApi } from './api/authApi'
export { authKeys } from './api/queries'
