import { useActionState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { LogIn } from 'lucide-react'
import { Input } from '@/components/ui'
import { errorMessage, isApiError } from '@/lib/api'
import { env } from '@/lib/env'
import { authApi } from '../api/authApi'
import { AuthCard } from '../components/AuthCard'
import { AuthLink } from '../components/AuthLink'
import { FormAlert } from '../components/FormAlert'
import { PasswordInput } from '../components/PasswordInput'
import { ResendVerification } from '../components/ResendVerification'
import { SubmitButton } from '../components/SubmitButton'
import { useAuthActions } from '../hooks/useAuthActions'
import { idleState, type AuthFormState } from '../types'
import { field, normalizeEmail, safeNext, validateEmail } from '../validation'

export function LoginPage() {
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  const expired = params.get('expired') === '1'
  const navigate = useNavigate()
  const { signIn } = useAuthActions()

  const [state, formAction] = useActionState<AuthFormState, FormData>(async (_prev, form) => {
    const email = normalizeEmail(field(form, 'email'))
    const password = field(form, 'password')
    const fieldErrors = {
      email: validateEmail(email),
      password: password ? undefined : 'اكتب الباسورد.',
    }
    if (fieldErrors.email || fieldErrors.password) {
      return { status: 'error', fieldErrors, values: { email } }
    }
    try {
      const session = await authApi.login({ email, password })
      signIn(session)
      navigate(next, { replace: true })
      return { status: 'success' }
    } catch (error) {
      const needsVerification = isApiError(error) && error.code === 'email_not_verified'
      return { status: 'error', message: errorMessage(error), needsVerification, values: { email } }
    }
  }, idleState)

  return (
    <AuthCard
      pageTitle="تسجيل الدخول"
      title="أهلاً بيك تاني"
      subtitle="ادخل على حسابك وكمّل من مطبخك."
      footer={
        <>
          معندكش حساب؟ <AuthLink to="/register">اعمل حساب جديد</AuthLink>
        </>
      }
    >
      {expired && state.status === 'idle' && (
        <FormAlert tone="info">الجلسة خلصت. سجّل دخولك تاني عشان تكمّل.</FormAlert>
      )}
      {import.meta.env.DEV && env.useMocks && state.status === 'idle' && (
        <FormAlert tone="info">
          وضع التجربة: <b dir="ltr">demo@matbakhak.app</b> / <b dir="ltr">demo1234</b>
        </FormAlert>
      )}
      {state.message && <FormAlert>{state.message}</FormAlert>}
      {state.needsVerification && state.values?.email && (
        <ResendVerification email={state.values.email} />
      )}

      <form action={formAction} noValidate className="flex flex-col gap-4">
        <Input
          label="الإيميل"
          name="email"
          type="email"
          dir="ltr"
          autoComplete="email"
          inputMode="email"
          defaultValue={state.values?.email}
          error={state.fieldErrors?.email}
          required
        />
        <PasswordInput
          label="الباسورد"
          name="password"
          autoComplete="current-password"
          error={state.fieldErrors?.password}
          required
        />
        <div className="-mt-1 flex justify-end text-[13px]">
          <AuthLink to="/forgot-password">نسيت الباسورد؟</AuthLink>
        </div>
        <SubmitButton>
          <LogIn aria-hidden />
          دخول
        </SubmitButton>
      </form>
    </AuthCard>
  )
}
