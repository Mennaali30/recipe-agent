import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ArrowLeft, CircleCheck } from 'lucide-react'
import { Input, PizzaLoader } from '@/components/ui'
import { errorMessage } from '@/lib/api'
import { useVerifyEmailQuery } from '../api/queries'
import { AuthCard } from '../components/AuthCard'
import { AuthLink } from '../components/AuthLink'
import { FormAlert } from '../components/FormAlert'
import { ResendVerification } from '../components/ResendVerification'
import { normalizeEmail, validateEmail } from '../validation'

/** Opened from the confirmation email: /verify-email?token=... */
export function VerifyEmailPage() {
  const [params] = useSearchParams()
  const token = params.get('token')
  const verify = useVerifyEmailQuery(token)
  const [email, setEmail] = useState('')
  const emailOk = !validateEmail(email)

  if (token && verify.isPending) {
    return (
      <AuthCard pageTitle="تأكيد الإيميل" title="بنأكد إيميلك…">
        <div className="flex justify-center py-4">
          <PizzaLoader size={120} withPlate label="بنأكد إيميلك" />
        </div>
      </AuthCard>
    )
  }

  if (verify.isSuccess) {
    return (
      <AuthCard pageTitle="تأكيد الإيميل" title="إيميلك اتأكد">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="grid size-16 place-items-center rounded-2xl bg-ok/14 text-ok-ink">
            <CircleCheck className="size-8" aria-hidden />
          </span>
          <p>تمام، حسابك جاهز.</p>
        </div>
        <Link
          to="/"
          replace
          className="inline-flex h-13 items-center justify-center gap-2 rounded-2xl bg-primary font-semibold text-on-primary [&_svg]:size-5"
        >
          ادخل على مطبخك
          <ArrowLeft aria-hidden />
        </Link>
      </AuthCard>
    )
  }

  // no token, or the link is used / expired / wrong
  return (
    <AuthCard
      pageTitle="تأكيد الإيميل"
      title="اللينك مش شغال"
      footer={<AuthLink to="/login">رجوع لتسجيل الدخول</AuthLink>}
    >
      <FormAlert>
        {token ? errorMessage(verify.error) : 'اللينك ده مش كامل.'} اكتب إيميلك ونبعتلك لينك جديد.
      </FormAlert>
      <Input
        label="الإيميل"
        name="email"
        type="email"
        dir="ltr"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      {emailOk && <ResendVerification key={email} email={normalizeEmail(email)} />}
    </AuthCard>
  )
}
