import { useActionState } from 'react'
import { useNavigate } from 'react-router'
import { MailCheck, UserPlus } from 'lucide-react'
import { Input } from '@/components/ui'
import { errorMessage, isApiError } from '@/lib/api'
import { authApi } from '../api/authApi'
import { AuthCard } from '../components/AuthCard'
import { AuthLink } from '../components/AuthLink'
import { DevLinkNotice } from '../components/DevLinkNotice'
import { FormAlert } from '../components/FormAlert'
import { PasswordInput } from '../components/PasswordInput'
import { ResendVerification } from '../components/ResendVerification'
import { SubmitButton } from '../components/SubmitButton'
import { useAuthActions } from '../hooks/useAuthActions'
import { idleState, type AuthFormState } from '../types'
import {
  field,
  normalizeEmail,
  PASSWORD_MIN,
  validateConfirm,
  validateEmail,
  validatePassword,
} from '../validation'

export function RegisterPage() {
  const navigate = useNavigate()
  const { signIn } = useAuthActions()

  const [state, formAction] = useActionState<AuthFormState, FormData>(async (_prev, form) => {
    const email = normalizeEmail(field(form, 'email'))
    const password = field(form, 'password')
    const fieldErrors = {
      email: validateEmail(email),
      password: validatePassword(password),
      confirm: validateConfirm(password, field(form, 'confirm')),
    }
    if (fieldErrors.email || fieldErrors.password || fieldErrors.confirm) {
      return { status: 'error', fieldErrors, values: { email } }
    }
    try {
      const session = await authApi.register({ email, password })
      if (!session.token) {
        // the server wants the email confirmed before the first login
        return { status: 'success', values: { email }, devLink: session.dev_link }
      }
      signIn(session)
      navigate('/', { replace: true })
      return { status: 'success' }
    } catch (error) {
      if (isApiError(error) && (error.code === 'taken' || error.code === 'bad_email')) {
        return { status: 'error', fieldErrors: { email: errorMessage(error) }, values: { email } }
      }
      if (isApiError(error) && error.code === 'bad_password') {
        return {
          status: 'error',
          fieldErrors: { password: errorMessage(error) },
          values: { email },
        }
      }
      return { status: 'error', message: errorMessage(error), values: { email } }
    }
  }, idleState)

  if (state.status === 'success' && state.values?.email) {
    return (
      <AuthCard pageTitle="أكّد إيميلك" title="فاضل خطوة واحدة">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="grid size-16 place-items-center rounded-2xl bg-tertiary/14 text-tertiary-ink">
            <MailCheck className="size-8" aria-hidden />
          </span>
          <p>
            بعتنا لينك تأكيد على <b dir="ltr">{state.values.email}</b>. افتحه وبعدين سجّل دخولك.
          </p>
        </div>
        <DevLinkNotice link={state.devLink} />
        <ResendVerification email={state.values.email} />
        <AuthLink to="/login" className="text-center">
          رجوع لتسجيل الدخول
        </AuthLink>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      pageTitle="حساب جديد"
      title="اعمل حسابك"
      subtitle="حساب واحد يحفظلك المخزن والحساسيات وخطط الوجبات."
      footer={
        <>
          عندك حساب؟ <AuthLink to="/login">سجّل دخول</AuthLink>
        </>
      }
    >
      {state.message && <FormAlert>{state.message}</FormAlert>}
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
          autoComplete="new-password"
          hint={`${PASSWORD_MIN} حروف على الأقل`}
          error={state.fieldErrors?.password}
          required
        />
        <PasswordInput
          label="أكّد الباسورد"
          name="confirm"
          autoComplete="new-password"
          error={state.fieldErrors?.confirm}
          required
        />
        <SubmitButton>
          <UserPlus aria-hidden />
          إنشاء الحساب
        </SubmitButton>
      </form>
    </AuthCard>
  )
}
