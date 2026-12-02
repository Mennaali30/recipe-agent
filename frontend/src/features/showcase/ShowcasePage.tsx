import { ShowcaseHeader } from './components/ShowcaseHeader'
import { ShowcaseHero } from './components/ShowcaseHero'
import { ButtonsDemo, InputsDemo, PillsDemo } from './components/ControlsDemo'
import { FeedbackDemo } from './components/FeedbackDemo'

/** Temporary UI-kit preview (step 0). Removed once the real home page exists. */
export function ShowcasePage() {
  return (
    <>
      <title>مكونات الواجهة · مطبخك</title>
      <ShowcaseHeader />
      <ShowcaseHero />
      <main className="mx-auto grid max-w-6xl gap-5 px-4 py-14 md:grid-cols-2">
        <ButtonsDemo />
        <PillsDemo />
        <InputsDemo />
        <FeedbackDemo />
      </main>
    </>
  )
}
