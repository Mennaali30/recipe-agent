import { useActionState } from 'react'
import { BadgeCheck, KeyRound, LogOut, MailWarning, UserRound } from 'lucide-react'
import { Button, Card, Pill } from '@/components/ui'
import {
  FormAlert,
  PasswordInput,
  ResendVerification,
  authApi,
  useAuthActions,
} from '@/features/auth'
import { errorMessage, isApiError } from '@/lib/api'
import type { MeOut } from '@/types/api'

type PasswordState = {
  status: 'idle' | 'error' | 'success'
  message?: string
  fields?: Partial<Record<Field, string>>
  /** what the user typed in the fields that were fine (React resets the form after an action) */
  keep?: Partial<Record<Field, string>>
}
type Field = 'old' | 'new' | 'confirm'

/** Email, confirmation status, change password (POST /auth/password) and log out. */
export function AccountCard({ me }: { me: MeOut }) {
  const { signOut } = useAuthActions()
  const [state, formAction, pending] = useActionState<PasswordState, FormData>(
    async (_p, form) => {
      const oldPassword = String(form.get('old') ?? '')
      const newPassword = String(form.get('new') ?? '')
      const confirm = String(form.get('confirm') ?? '')
      const fields = {
        old: oldPassword ? undefined : 'اكتب الباسورد الحالي.',
        new:
          newPassword.length >= 8 && newPassword.length <= 128
            ? undefined
            : 'الباسورد لازم يكون من 8 لـ 128 حرف.',
        confirm: confirm === newPassword ? undefined : 'الباسوردين مش زي بعض.',
      }
      const keep = (bad: Partial<Record<Field, string | undefined>>) => ({
        old: bad.old ? '' : oldPassword,
        new: bad.new ? '' : newPassword,
        confirm: bad.new || bad.confirm ? '' : confirm,
      })
      if (fields.old || fields.new || fields.confirm)
        return { status: 'error', fields, keep: keep(fields) }
      try {
        await authApi.changePassword({ old_password: oldPassword, new_password: newPassword })
        return { status: 'success' }
      } catch (error) {
        if (isApiError(error) && error.code === 'invalid_credentials')
          return {
            status: 'error',
            fields: { old: 'الباسورد الحالي غلط.' },
            keep: keep({ old: 'x' }),
          }
        if (isApiError(error) && error.code === 'bad_password')
          return {
            status: 'error',
            fields: { new: errorMessage(error) },
            keep: keep({ new: 'x' }),
          }
        return { status: 'error', message: errorMessage(error), keep: keep({}) }
      }
    },
    { status: 'idle' },
  )

  return (
    <Card>
      <Card.Header>
        <Card.Title>
          <UserRound aria-hidden />
          الحساب
        </Card.Title>
        <Button size="sm" variant="ghost" onClick={signOut}>
          <LogOut aria-hidden />
          خروج
        </Button>
      </Card.Header>
      <Card.Body>
        <div className="flex flex-wrap items-center gap-2">
          <span dir="ltr" className="font-semibold">
            {me.email ?? me.user_id}
          </span>
          {me.verified ? (
            <Pill tone="ok">
              <BadgeCheck aria-hidden />
              الإيميل متأكد
            </Pill>
          ) : (
            <Pill tone="warn">
              <MailWarning aria-hidden />
              الإيميل لسه متأكدش
            </Pill>
          )}
        </div>
        {!me.verified && me.email && <ResendVerification email={me.email} />}

        <form
          action={formAction}
          noValidate
          className="flex flex-col gap-3 border-t border-line/70 pt-4"
        >
          <h3 className="flex items-center gap-2 font-semibold">
            <KeyRound className="size-4" aria-hidden />
            غيّر الباسورد
          </h3>
          {state.status === 'success' && <FormAlert tone="success">الباسورد اتغيّر.</FormAlert>}
          {state.message && <FormAlert>{state.message}</FormAlert>}
          <PasswordInput
            label="الباسورد الحالي"
            name="old"
            defaultValue={state.keep?.old}
            autoComplete="current-password"
            error={state.fields?.old}
          />
          <PasswordInput
            label="الباسورد الجديد"
            name="new"
            defaultValue={state.keep?.new}
            autoComplete="new-password"
            hint="8 حروف على الأقل"
            error={state.fields?.new}
          />
          <PasswordInput
            label="أكّد الباسورد الجديد"
            name="confirm"
            defaultValue={state.keep?.confirm}
            autoComplete="new-password"
            error={state.fields?.confirm}
          />
          <Button type="submit" loading={pending} className="self-start">
            حفظ الباسورد
          </Button>
        </form>
      </Card.Body>
    </Card>
  )
}
