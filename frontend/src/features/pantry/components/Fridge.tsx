import type { ReactNode } from 'react'
import { Carrot, DoorOpen, Snowflake } from 'lucide-react'
import type { PantryItem } from '@/types/api'
import type { GroupedPantry } from '../groupItems'
import { EggTray } from './EggTray'
import { FridgeItem } from './FridgeItem'

type FridgeProps = {
  groups: GroupedPantry
  selectedId: number | null
  onSelect: (item: PantryItem) => void
}

function ZoneHeader({ icon, label, temp }: { icon: ReactNode; label: string; temp?: string }) {
  return (
    <div className="mb-1.5 flex items-center justify-between gap-1 text-[11.5px] font-semibold text-fg/70 sm:mb-2.5 sm:text-[12.5px]">
      <span className="flex items-center gap-1.5 [&_svg]:size-4">
        {icon}
        {label}
      </span>
      {temp && (
        <span
          dir="ltr"
          className="rounded-full bg-surface/60 px-1.5 py-0.5 text-[10.5px] tabular sm:px-2 sm:text-[11.5px]"
        >
          {temp}
        </span>
      )}
    </div>
  )
}

function Row({ children, empty }: { children: ReactNode[]; empty: string }) {
  return (
    <div className="flex min-h-16 flex-wrap items-end gap-1.5 px-0.5 sm:min-h-24 sm:gap-2.5 sm:px-1">
      {children.length ? (
        children
      ) : (
        <span className="self-center text-xs text-muted/80">{empty}</span>
      )}
    </div>
  )
}

/**
 * The pantry as a fridge: frosted freezer, two glass shelves under an LED, a crisper drawer,
 * and the open door with bottles and the egg tray. Each item is a button (keyboard works).
 */
export function Fridge({ groups, selectedId, onSelect }: FridgeProps) {
  const jar = (item: PantryItem, zone: 'freezer' | 'shelf' | 'crisper' | 'door', tall = false) => (
    <FridgeItem
      key={item.id}
      item={item}
      zone={zone}
      tall={tall}
      selected={item.id === selectedId}
      onSelect={onSelect}
    />
  )

  return (
    // Always the navy "night" fridge, whatever the page theme: data-theme scopes the dark
    // tokens (colours, text, dark: variants) to the fridge only. text-fg re-reads the colour
    // inside that scope (an inherited `color` would still be the page theme's).
    <div
      data-theme="dark"
      className="grid grid-cols-[minmax(0,1fr)_minmax(0,.42fr)] gap-1.5 rounded-[24px] bg-[linear-gradient(135deg,var(--mk-shell-a),var(--mk-shell-b))] p-2 text-fg shadow-soft sm:gap-2.5 sm:rounded-[30px] sm:p-3"
    >
      {/* main cabinet */}
      <div className="flex flex-col overflow-hidden rounded-[18px] bg-[linear-gradient(180deg,var(--mk-in-a),var(--mk-in-b))] shadow-[inset_0_0_0_6px_color-mix(in_oklab,var(--mk-shell-b)_70%,transparent),inset_0_18px_30px_-18px_rgb(0_0_0/.25)] sm:rounded-[22px]">
        <section
          aria-label="الفريزر"
          className="border-b-8 border-[color-mix(in_oklab,var(--mk-shell-b)_85%,transparent)] bg-[var(--mk-frost)] px-2.5 pt-2.5 pb-3 sm:px-4 sm:pt-3.5 sm:pb-4"
        >
          <ZoneHeader icon={<Snowflake />} label="الفريزر" temp="-18°C" />
          <Row empty="الفريزر فاضي">{groups.freezer.map((i) => jar(i, 'freezer'))}</Row>
        </section>

        <div className="relative flex flex-1 flex-col gap-3.5 px-2.5 pt-4 pb-2.5 sm:gap-5 sm:px-4 sm:pt-5 sm:pb-3.5">
          <span
            aria-hidden
            className="absolute inset-x-[18%] top-0 h-1.5 rounded-b-lg bg-[var(--mk-led)] shadow-[0_0_18px_6px_color-mix(in_oklab,var(--mk-led)_60%,transparent),0_0_60px_20px_color-mix(in_oklab,var(--mk-led)_25%,transparent)]"
          />
          {groups.shelves.map((shelf, n) => (
            <section
              key={n}
              aria-label={`الرف ${n === 0 ? 'الأول' : 'التاني'}`}
              className="relative pb-2.5"
            >
              <Row empty="الرف فاضي">{shelf.map((i) => jar(i, 'shelf'))}</Row>
              <span
                aria-hidden
                className="absolute -inset-x-2.5 bottom-0 h-2 border-t border-white/90 bg-[linear-gradient(180deg,rgb(255_255_255/.9),var(--mk-glass))] shadow-[0_8px_14px_-6px_rgb(0_0_0/.22)] sm:-inset-x-4 sm:h-2.5"
              />
            </section>
          ))}
          <section
            aria-label="درج الخضار"
            className="-mx-0.5 rounded-xl border border-tertiary/25 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--mk-tertiary)_10%,transparent),color-mix(in_oklab,var(--mk-tertiary)_18%,transparent))] px-2 pt-2 pb-2 sm:-mx-1 sm:rounded-2xl sm:px-3 sm:pt-2.5 sm:pb-3"
          >
            <ZoneHeader icon={<Carrot />} label="درج الخضار" temp="4°C" />
            <Row empty="مفيش خضار">{groups.crisper.map((i) => jar(i, 'crisper'))}</Row>
            <span
              aria-hidden
              className="mx-auto mt-2 block h-1.5 w-16 rounded-full bg-tertiary/45"
            />
          </section>
        </div>
      </div>

      {/* door */}
      <section
        aria-label="باب التلاجة"
        className="flex flex-col gap-2.5 rounded-[18px] bg-[linear-gradient(180deg,var(--mk-in-a),var(--mk-in-b))] px-1.5 py-2.5 shadow-[inset_0_0_0_6px_color-mix(in_oklab,var(--mk-shell-b)_70%,transparent)] sm:fridge-door sm:gap-3.5 sm:rounded-[22px] sm:px-2.5 sm:py-3.5"
      >
        <ZoneHeader icon={<DoorOpen />} label="الباب" />
        <div className="relative flex flex-wrap items-end justify-center gap-1 px-0.5 pt-1 after:pointer-events-none after:absolute after:-inset-x-0.5 after:-bottom-1.5 after:h-6 after:rounded-b-[10px] after:border after:border-t-0 after:border-white/60 after:bg-[var(--mk-glass)] sm:gap-1.5 sm:px-1 sm:pt-1.5">
          {groups.door.length ? (
            groups.door.map((i) => jar(i, 'door', true))
          ) : (
            <span className="py-6 text-xs text-muted/80">مفيش إزايز</span>
          )}
        </div>
        {groups.eggs && (
          <EggTray
            item={groups.eggs}
            selected={groups.eggs.id === selectedId}
            onSelect={onSelect}
          />
        )}
      </section>
    </div>
  )
}
