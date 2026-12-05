import { CalendarDays, ChefHat, MilkOff, Refrigerator, Soup, Timer } from 'lucide-react'

const SUGGESTIONS = [
  { icon: Timer, text: 'عندي فراخ ورز وثوم وعايز أكلة تخلص في نص ساعة' },
  { icon: Soup, text: 'عايز أعمل كشري' },
  { icon: CalendarDays, text: 'اعملي خطة وجبات للأسبوع بـ 600 جنيه' },
  { icon: MilkOff, text: 'عندي بطاطس وبيض وعندي حساسية من اللبن' },
  { icon: Refrigerator, text: 'إيه اللي قرب يخلص في مطبخي؟' },
] as const

/** First screen of an empty chat: what the assistant does, and ready questions to tap. */
export function ChatEmptyState({ onPick }: { onPick: (text: string) => void }) {
  return (
    <div className="m-auto flex w-full max-w-xl flex-col items-center gap-6 py-8 text-center">
      <span className="grid size-16 place-items-center rounded-3xl bg-primary text-on-primary shadow-soft">
        <ChefHat className="size-8" aria-hidden />
      </span>
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold">أهلاً، أنا مطبخك</h2>
        <p className="text-muted">
          قولي المكونات اللي عندك بالعربي أو بالإنجليزي، وأنا أقترحلك وصفات بالخطوات والتكلفة، أو
          أعملك خطة للأسبوع.
        </p>
      </div>
      <ul className="flex w-full flex-col gap-2">
        {SUGGESTIONS.map(({ icon: Icon, text }) => (
          <li key={text}>
            <button
              type="button"
              onClick={() => onPick(text)}
              className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-start text-sm glass transition hover:-translate-y-0.5 hover:border-primary/50"
            >
              <Icon className="size-5 shrink-0 text-primary-ink" aria-hidden />
              {text}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
