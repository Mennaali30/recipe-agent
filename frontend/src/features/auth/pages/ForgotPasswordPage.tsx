import { useActionState } from 'react'
import { Send } from 'lucide-react'
import { Input } from '@/components/ui'
import { errorMessage } from '@/lib/api'
import { authApi } from '../api/authApi'
import { AuthCard } from '../components/AuthCard'
import { AuthLink } from '../components/AuthLink'
import { DevLinkNotice } from '../components/DevLinkNotice'
import { FormAlert } from '../components/FormAlert'
import { SubmitButton } from '../components/SubmitButton'
import { idleState, type AuthFormState } from '../types'
import { field, normalizeEmail, validateEmail } from '../validation'

export function ForgotPasswordPage() {
  const [state, formAction] = useActionState<AuthFormState, FormData>(async (_prev, form) => {
    const email = normalizeEmail(field(form, 'email'))
    const emailError = validateEmail(email)
    if (emailError)
      return { status: 'error', fieldErrors: { email: emailError }, values: { email } }
    try {
      const out = await authApi.forgotPassword({ email })
      return { status: 'success', values: { email }, devLink: out.dev_link }
    } catch (error) {
      return { status: 'error', message: errorMessage(error), values: { email } }
    }
  }, idleState)

  const footer = <AuthLink to="/login">رجوع لتسجيل الدخول</AuthLink>

  if (state.status === 'success') {
    return (
      <AuthCard pageTitle="نسيت الباسورد" title="شوف إيميلك" footer={footer}>
        {/* the server never says whether the email has an account, so neither do we */}
        <FormAlert tone="success">
          لو <b dir="ltr">{state.values?.email}</b> عليه حساب، هيوصله لينك تغيير الباسورد. اللينك
          شغال 30 دقيقة ولمرة واحدة.
        </FormAlert>
        <DevLinkNotice link={state.devLink} />
      </AuthCard>
    )
  }

  return (
    <AuthCard
      pageTitle="نسيت الباسورد"
      title="نسيت الباسورد؟"
      subtitle="اكتب إيميلك وهنبعتلك لينك تعمل بيه باسورد جديد."
      footer={footer}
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
        <SubmitButton>
          <Send aria-hidden />
          ابعتلي اللينك
        </SubmitButton>
      </form>
    </AuthCard>
  )
}
