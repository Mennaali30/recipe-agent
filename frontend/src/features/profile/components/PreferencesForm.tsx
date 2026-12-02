import { useState } from 'react'
import { House, Save, SlidersHorizontal, Store } from 'lucide-react'
import { Button, Card, Input, Select, TagInput, Tabs, type TabOption } from '@/components/ui'
import { FormAlert } from '@/features/auth'
import { errorMessage, isApiError } from '@/lib/api'
import type { BudgetPeriod, ProfileMode, ProfileView } from '@/types/api'
import { useProfileActions } from '../hooks/useProfileActions'

const MODES: readonly TabOption<ProfileMode>[] = [
  { value: 'household', label: 'للبيت', icon: House },
  { value: 'business', label: 'لمشروع أكل', icon: Store },
]
const PERIODS = [
  { value: '', label: 'من غير' },
  { value: 'daily', label: 'في اليوم' },
  { value: 'weekly', label: 'في الأسبوع' },
  { value: 'monthly', label: 'في الشهر' },
] as const

const numOrNull = (v: string) => {
  const n = Number(v.replace(',', '.'))
  return v.trim() === '' || !Number.isFinite(n) ? null : n
}

/** Kitchen preferences the assistant uses: family, budget, time, diet, dislikes, mode. */
export function PreferencesForm({ profile }: { profile: ProfileView }) {
  const { update } = useProfileActions(profile.user_id)
  const [mode, setMode] = useState<ProfileMode>(profile.mode)
  const [family, setFamily] = useState(profile.family_size ? String(profile.family_size) : '')
  const [budget, setBudget] = useState(profile.budget_egp != null ? String(profile.budget_egp) : '')
  const [period, setPeriod] = useState<string>(profile.budget_period ?? '')
  const [minutes, setMinutes] = useState(profile.max_minutes ? String(profile.max_minutes) : '')
  const [diet, setDiet] = useState(profile.diet)
  const [disliked, setDisliked] = useState(profile.disliked_ingredients)
  const [cuisines, setCuisines] = useState(profile.favorite_cuisines)
  const [bizName, setBizName] = useState(profile.business_name ?? '')
  const [bizType, setBizType] = useState(profile.business_type ?? '')
  const fieldError = (name: string) =>
    isApiError(update.error) ? update.error.fieldMessage(name) : undefined

  return (
    <Card>
      <Card.Header>
        <Card.Title>
          <SlidersHorizontal aria-hidden />
          تفضيلات المطبخ
        </Card.Title>
      </Card.Header>
      <Card.Body>
        <form
          className="flex flex-col gap-4"
          // any edit makes the last "saved" / error message stale
          onChange={() => {
            if (!update.isIdle && !update.isPending) update.reset()
          }}
          onSubmit={(e) => {
            e.preventDefault()
            update.mutate({
              mode,
              family_size: numOrNull(family),
              budget_egp: numOrNull(budget),
              budget_period: (period || null) as BudgetPeriod | null,
              max_minutes: numOrNull(minutes),
              diet,
              disliked_ingredients: disliked,
              favorite_cuisines: cuisines,
              business_name: mode === 'business' ? bizName.trim() || null : null,
              business_type: mode === 'business' ? bizType.trim() || null : null,
            })
          }}
        >
          <Tabs
            label="نوع الاستخدام"
            value={mode}
            options={MODES}
            onChange={setMode}
            className="self-start"
          />
          {mode === 'business' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="اسم المشروع"
                value={bizName}
                onChange={(e) => setBizName(e.target.value)}
                maxLength={200}
              />
              <Input
                label="نوعه"
                value={bizType}
                onChange={(e) => setBizType(e.target.value)}
                placeholder="مثلاً: أكل بيتي"
                maxLength={200}
              />
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="عدد أفراد البيت"
              inputMode="numeric"
              dir="ltr"
              value={family}
              onChange={(e) => setFamily(e.target.value)}
              error={fieldError('family_size') ? 'من 1 لـ 50.' : undefined}
            />
            <Input
              label="أقصى وقت للأكلة (دقيقة)"
              inputMode="numeric"
              dir="ltr"
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
              error={fieldError('max_minutes') ? 'من 5 لـ 1440 دقيقة.' : undefined}
            />
            <Input
              label="الميزانية (ج.م)"
              inputMode="decimal"
              dir="ltr"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
            />
            <Select
              label="الميزانية دي"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              options={PERIODS}
            />
          </div>
          <TagInput
            label="نظام الأكل"
            values={diet}
            onChange={setDiet}
            placeholder="مثلاً: نباتي، قليل السكر"
          />
          <TagInput
            label="حاجات مش بتحبها"
            values={disliked}
            onChange={setDisliked}
            tone="avoid"
            placeholder="مثلاً: باذنجان"
          />
          <TagInput
            label="مطابخ بتحبها"
            values={cuisines}
            onChange={setCuisines}
            placeholder="مثلاً: مصري، شامي"
          />
          {update.isSuccess && <FormAlert tone="success">اتحفظ.</FormAlert>}
          {update.isError && !fieldError('family_size') && !fieldError('max_minutes') && (
            <FormAlert>{errorMessage(update.error)}</FormAlert>
          )}
          <Button type="submit" loading={update.isPending} className="self-start">
            <Save aria-hidden />
            حفظ التفضيلات
          </Button>
        </form>
      </Card.Body>
    </Card>
  )
}
