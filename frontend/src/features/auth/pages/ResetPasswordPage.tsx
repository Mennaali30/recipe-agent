import { useActionState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { KeyRound, LogIn } from 'lucide-react'
import { errorMessage, isApiError } from '@/lib/api'
import { authApi } from '../api/authApi'
import { AuthCard } from '../components/AuthCard'
import { AuthLink } from '../components/AuthLink'
import { FormAlert } from '../components/FormAlert'
import { PasswordInput } from '../components/PasswordInput'
import { SubmitButton } from '../components/SubmitButton'
import { idleState, type AuthFormState } from '../types'
import { field, PASSWORD_MIN, validateConfirm, validatePassword } from '../validation'

/** Opened from the reset email: /reset-password?token=... */
export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const token = params.get('token')

  const [state, formAction] = useActionState<AuthFormState, FormData>(async (_prev, form) => {
    const password = field(form, 'password')
    const fieldErrors = {
      password: validatePassword(password),
      confirm: validateConfirm(password, field(form, 'confirm')),
    }
    if (fieldErrors.password || fieldErrors.confirm) return { status: 'error', fieldErrors }
    try {
      await authApi.resetPassword({ token: token ?? '', new_password: password })
      return { status: 'success' }
    } catch (error) {
      // a too-short password keeps the link valid; any other token error means a new link is needed
      if (isApiError(error) && error.code === 'bad_password') {
        return { status: 'error', fieldErrors: { password: errorMessage(error) } }
      }
      return { status: 'error', message: errorMessage(error) }
    }
  }, idleState)

  if (!token) {
    return (
      <AuthCard pageTitle="تغيير الباسورد" title="اللينك ناقص">
        <FormAlert>اللينك ده مش كامل. افتح اللينك من الإيميل تاني، أو اطلب لينك جديد.</FormAlert>
        <AuthLink to="/forgot-password" className="text-center">
          اطلب لينك جديد
        </AuthLink>
      </AuthCard>
    )
  }

  if (state.status === 'success') {
    return (
      <AuthCard pageTitle="تغيير الباسورد" title="الباسورد اتغيّر">
        <FormAlert tone="success">تمام، سجّل دخولك دلوقتي بالباسورد الجديد.</FormAlert>
        <Link
          to="/login"
          replace
          className="inline-flex h-13 items-center justify-center gap-2 rounded-2xl bg-primary font-semibold text-on-primary [&_svg]:size-5"
        >
          <LogIn aria-hidden />
          تسجيل الدخول
        </Link>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      pageTitle="تغيير الباسورد"
      title="باسورد جديد"
      subtitle="اختار باسورد جديد لحسابك."
      footer={<AuthLink to="/login">رجوع لتسجيل الدخول</AuthLink>}
    >
      {state.message && (
        <FormAlert>
          {state.message} <AuthLink to="/forgot-password">اطلب لينك جديد</AuthLink>
        </FormAlert>
      )}
      <form action={formAction} noValidate className="flex flex-col gap-4">
        <PasswordInput
          label="الباسورد الجديد"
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
          <KeyRound aria-hidden />
          غيّر الباسورد
        </SubmitButton>
      </form>
    </AuthCard>
  )
}
