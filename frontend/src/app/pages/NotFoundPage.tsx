import { Link } from 'react-router'
import { House } from 'lucide-react'
import { Card, PizzaLoader } from '@/components/ui'

export default function NotFoundPage() {
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <title>الصفحة مش موجودة · مطبخك</title>
      <Card className="w-full max-w-md">
        <Card.Body className="items-center py-10 text-center">
          <PizzaLoader size={96} />
          <p className="font-display text-6xl text-primary-ink tabular">404</p>
          <h1 className="text-2xl">الصفحة دي مش موجودة</h1>
          <p className="text-muted">يمكن اللينك غلط، أو الصفحة اتشالت.</p>
          <Link
            to="/"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 font-semibold text-on-primary [&_svg]:size-4"
          >
            <House aria-hidden />
            ارجع للرئيسية
          </Link>
        </Card.Body>
      </Card>
    </main>
  )
}
