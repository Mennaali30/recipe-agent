import { useActionState, useEffect, useRef } from 'react'
import { useFormStatus } from 'react-dom'
import { Plus, X } from 'lucide-react'
import { Button, IconButton, Input, Select } from '@/components/ui'
import type { PantryItem } from '@/types/api'
import { usePantryMutations } from '../hooks/usePantryMutations'
import { pantryErrorMessage } from '../pantryErrors'
import { UNIT_OPTIONS, thresholdInBase } from '../units'

type State = { error?: string; fieldErrors?: { name?: string; quantity?: string } }

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" loading={pending} className="flex-1">
      <Plus aria-hidden />
      ضيف للمطبخ
    </Button>
  )
}

/**
 * Add an item (POST /pantry/items). The backend converts units, merges with an existing item
 * of the same kind and keeps the earliest expiry. The low-stock level is sent in the item's
 * base unit (1 كيلو -> 1000), which is how the backend stores it.
 */
export function AddItemDialog({
  open,
  onClose,
  onAdded,
}: {
  open: boolean
  onClose: () => void
  onAdded: (item: PantryItem) => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const { add } = usePantryMutations()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      // start on the item name, not the close button, so typing can begin at once
      dialog.querySelector<HTMLInputElement>('input[name="name"]')?.focus()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  const [state, formAction] = useActionState<State, FormData>(async (_prev, form) => {
    const name = String(form.get('name') ?? '').trim()
    const quantity = Number(String(form.get('quantity') ?? '').replace(',', '.'))
    const unit = String(form.get('unit') ?? 'kg')
    const expiry = String(form.get('expiry') ?? '') || null
    const lowRaw = String(form.get('low') ?? '').trim()
    const fieldErrors = {
      name: name ? undefined : 'اكتب اسم الصنف.',
      quantity: Number.isFinite(quantity) && quantity > 0 ? undefined : 'اكتب كمية أكبر من صفر.',
    }
    if (fieldErrors.name || fieldErrors.quantity) return { fieldErrors }
    const low = lowRaw ? thresholdInBase(Number(lowRaw.replace(',', '.')), unit) : null
    try {
      const rows = await add.mutateAsync({ name, quantity, unit, expiry, low_stock_threshold: low })
      const row = rows[0]
      if (row) onAdded(row)
      onClose()
      return {}
    } catch (error) {
      return { error: pantryErrorMessage(error) }
    }
  }, {})

  return (
    <dialog
      ref={ref}
      aria-labelledby="add-item-title"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-card p-0 text-fg glass backdrop:bg-black/45 backdrop:backdrop-blur-sm"
    >
      <form action={formAction} noValidate className="flex flex-col gap-4 p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 id="add-item-title" className="text-xl font-semibold">
            ضيف للمطبخ
          </h2>
          <IconButton label="اقفل" onClick={onClose}>
            <X />
          </IconButton>
        </div>
        {state.error && (
          <p role="alert" className="rounded-xl bg-bad/10 px-3 py-2 text-[13px] text-bad-ink">
            {state.error}
          </p>
        )}
        <Input
          label="الصنف"
          name="name"
          placeholder="مثلاً: رز، لبن، فراخ"
          error={state.fieldErrors?.name}
          required
        />
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="الكمية"
            name="quantity"
            inputMode="decimal"
            dir="ltr"
            error={state.fieldErrors?.quantity}
            required
          />
          <Select label="الوحدة" name="unit" defaultValue="kg" options={UNIT_OPTIONS} />
        </div>
        <Input
          label="تاريخ الصلاحية"
          name="expiry"
          type="date"
          dir="ltr"
          hint="اختياري، بس بيخلينا ننبهك قبل ما ينتهي."
        />
        <Input
          label="نبهني لما يوصل لـ"
          name="low"
          inputMode="decimal"
          dir="ltr"
          hint="اختياري، بنفس الوحدة اللي فوق (مش للكوباية والمعالق)."
        />
        <div className="flex gap-2">
          <SubmitButton />
          <Button variant="ghost" onClick={onClose}>
            إلغاء
          </Button>
        </div>
      </form>
    </dialog>
  )
}
