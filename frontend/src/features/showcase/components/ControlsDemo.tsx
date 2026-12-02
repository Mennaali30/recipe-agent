import { useState } from 'react'
import {
  Bookmark,
  Check,
  Eye,
  EyeOff,
  LogIn,
  OctagonX,
  Plus,
  Star,
  Trash2,
  AlarmClock,
} from 'lucide-react'
import { Button, IconButton, Input, Pill } from '@/components/ui'
import { ShowcaseSection } from './ShowcaseSection'

export function ButtonsDemo() {
  const [loading, setLoading] = useState(false)
  return (
    <ShowcaseSection title="الزراير">
      <div className="flex flex-wrap gap-2">
        <Button>
          <LogIn aria-hidden />
          دخول
        </Button>
        <Button variant="secondary">إنشاء حساب</Button>
        <Button variant="ghost">إلغاء</Button>
        <Button variant="danger">
          <Trash2 aria-hidden />
          امسح
        </Button>
        <Button variant="danger-ghost">ارميه</Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm">
          <Plus aria-hidden />
          صغير
        </Button>
        <Button size="lg">كبير</Button>
        <Button
          loading={loading}
          onClick={() => {
            setLoading(true)
            window.setTimeout(() => setLoading(false), 2500)
          }}
        >
          {loading ? 'استنى' : 'جرّب التحميل'}
        </Button>
        <IconButton label="احفظ الوصفة">
          <Bookmark />
        </IconButton>
      </div>
    </ShowcaseSection>
  )
}

export function PillsDemo() {
  return (
    <ShowcaseSection title="الحالات والمكونات">
      <div className="flex flex-wrap gap-2">
        <Pill tone="ok">
          <Check aria-hidden />
          ضمن الميزانية
        </Pill>
        <Pill tone="warn">
          <AlarmClock aria-hidden />
          قرب ينتهي
        </Pill>
        <Pill tone="bad">
          <OctagonX aria-hidden />
          منتهي
        </Pill>
        <Pill tone="brand">
          <Star aria-hidden />
          الأنسب ليك
        </Pill>
      </div>
      <div className="flex flex-wrap gap-2">
        <Pill tone="have">رز</Pill>
        <Pill tone="have">عدس</Pill>
        <Pill tone="missing">صلصة طماطم</Pill>
        <Pill tone="missing">حمص</Pill>
      </div>
    </ShowcaseSection>
  )
}

export function InputsDemo() {
  const [show, setShow] = useState(false)
  return (
    <ShowcaseSection title="الحقول">
      <Input label="الإيميل" name="email" type="email" dir="ltr" defaultValue="sara@example.com" />
      <Input
        label="الباسورد"
        name="password"
        type={show ? 'text' : 'password'}
        defaultValue="1234"
        error="الباسورد لازم يكون من 8 لـ 128 حرف."
        endSlot={
          <IconButton
            size="sm"
            label={show ? 'اخفي الباسورد' : 'اظهر الباسورد'}
            className="border-0 bg-transparent"
            onClick={() => setShow((v) => !v)}
          >
            {show ? <EyeOff /> : <Eye />}
          </IconButton>
        }
      />
      <Input label="الميزانية" name="budget" inputMode="decimal" hint="بالجنيه المصري" />
    </ShowcaseSection>
  )
}
