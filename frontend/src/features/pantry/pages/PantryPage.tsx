import { useRef, useState } from 'react'
import { CircleCheck, List, MousePointerClick, Plus, Refrigerator } from 'lucide-react'
import { Button, Card, PizzaLoader, Tabs, type TabOption } from '@/components/ui'
import { ErrorFallback } from '@/components/layout'
import { useMediaQuery, usePrefersReducedMotion } from '@/hooks'
import type { PantryItem } from '@/types/api'
import { usePantryList } from '../api/queries'
import { AddItemDialog } from '../components/AddItemDialog'
import { Cupboard } from '../components/Cupboard'
import { Fridge } from '../components/Fridge'
import { ItemDetail } from '../components/ItemDetail'
import { PantryList } from '../components/PantryList'
import { PantrySummary } from '../components/PantrySummary'
import { groupItems } from '../groupItems'

type View = 'fridge' | 'list'
const VIEWS: readonly TabOption<View>[] = [
  { value: 'fridge', label: 'التلاجة', icon: Refrigerator },
  { value: 'list', label: 'قايمة', icon: List },
]

/** "مطبخي": the pantry as an interactive fridge + cupboard, or as a list. */
export function PantryPage() {
  const pantry = usePantryList()
  const [view, setView] = useState<View>('fridge')
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [adding, setAdding] = useState(false)
  const [note, setNote] = useState('')

  const items = pantry.data ?? []
  // derived, not stored: the selected row always reflects the latest server data
  const selected = items.find((i) => i.id === selectedId) ?? null
  const groups = groupItems(items)
  const detailRef = useRef<HTMLDivElement>(null)
  const sideBySide = useMediaQuery('(min-width: 1280px)')
  const reduceMotion = usePrefersReducedMotion()

  function select(item: PantryItem) {
    const opening = item.id !== selectedId
    setSelectedId(opening ? item.id : null)
    // on phones / tablets the details are below the fridge: bring them into view
    if (opening && !sideBySide) {
      detailRef.current?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start',
      })
    }
  }

  let main
  if (pantry.isPending) {
    main = (
      <div className="grid min-h-[50vh] place-items-center">
        <PizzaLoader size={120} withPlate label="بنفتح التلاجة" />
      </div>
    )
  } else if (pantry.isError) {
    main = <ErrorFallback error={pantry.error} resetErrorBoundary={() => void pantry.refetch()} />
  } else if (view === 'list' && items.length) {
    main = <PantryList items={items} selectedId={selectedId} onSelect={select} />
  } else {
    main = <Fridge groups={groups} selectedId={selectedId} onSelect={select} />
  }

  return (
    <div className="flex flex-col gap-5">
      <title>مطبخي · مطبخك</title>
      <Card>
        <Card.Body className="flex-row flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-primary text-on-primary shadow-soft">
              <Refrigerator className="size-6" aria-hidden />
            </span>
            <div>
              <h1 className="text-2xl font-bold">مطبخي</h1>
              <p className="text-sm text-muted">
                {items.length
                  ? `${items.length} صنف في مطبخك`
                  : 'ضيف اللي عندك عشان نقترحلك وصفات ونفكّرك بالصلاحية'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Tabs label="طريقة العرض" value={view} options={VIEWS} onChange={setView} />
            <Button onClick={() => setAdding(true)}>
              <Plus aria-hidden />
              ضيف
            </Button>
          </div>
        </Card.Body>
      </Card>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="min-w-0">{main}</div>
        <aside aria-label="تفاصيل الصنف والملخص" className="flex flex-col gap-4">
          <PantrySummary items={items} />
          <p
            role="status"
            aria-live="polite"
            className={
              note
                ? 'flex items-center gap-2 rounded-2xl border border-ok/35 bg-ok/10 px-3 py-2 text-[13.5px]'
                : 'sr-only'
            }
          >
            {note && <CircleCheck className="size-4 shrink-0 text-ok-ink" aria-hidden />}
            {note}
          </p>
          <div ref={detailRef} className="scroll-mt-28">
            {selected ? (
              <ItemDetail key={selected.id} item={selected} onDone={setNote} />
            ) : (
              <Card>
                <Card.Body className="items-center py-8 text-center text-sm text-muted">
                  <MousePointerClick className="size-7 text-primary-ink" aria-hidden />
                  {items.length
                    ? 'دوس على أي صنف عشان تشوف تفاصيله وتستخدم منه.'
                    : 'مطبخك فاضي. ابدأ بزرار «ضيف».'}
                </Card.Body>
              </Card>
            )}
          </div>
          <Cupboard items={groups.cupboard} selectedId={selectedId} onSelect={select} />
        </aside>
      </div>

      <AddItemDialog
        open={adding}
        onClose={() => setAdding(false)}
        onAdded={(row) => {
          setSelectedId(row.id)
          setNote(`ضفنا ${row.name}.`)
        }}
      />
    </div>
  )
}
