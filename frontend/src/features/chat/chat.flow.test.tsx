import { describe, expect, it } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import type { RouteObject } from 'react-router'
import { tokenStorage } from '@/lib/auth/tokenStorage'
import { server } from '@/mocks/server'
import { api } from '@/mocks/utils'
import { pantryOf } from '@/mocks/handlers/pantry'
import { renderRoutes } from '@/test/renderRoute'
import { RequireAuth } from '@/features/auth'
import { ChatPage } from './pages/ChatPage'

const DEMO = 'u_demo000001'
const routes: RouteObject[] = [
  { element: <RequireAuth />, children: [{ path: '/chat', element: <ChatPage /> }] },
]
const SLOW = { timeout: 6000 }

function open(path = '/chat') {
  tokenStorage.set(`mock.${DEMO}`)
  return renderRoutes(routes, path)
}

async function sendMessage(user: ReturnType<typeof userEvent.setup>, text: string) {
  await user.type(await screen.findByLabelText('رسالتك'), text)
  await user.click(screen.getByRole('button', { name: 'ابعت' }))
}

describe('chat', () => {
  it('shows the message at once, then the answer rendered as markdown', async () => {
    const user = userEvent.setup()
    open()
    await user.click(await screen.findByRole('button', { name: /عندي فراخ ورز وثوم/ }))

    const log = await screen.findByRole('log', { name: 'المحادثة' })
    expect(within(log).getByText(/عندي فراخ ورز وثوم/)).toBeInTheDocument()
    expect(
      await screen.findByText('لقيتلك 3 وصفات تقدر تعملها باللي عندك:', {}, SLOW),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /فراخ بالرز والثوم/ })).toBeInTheDocument()
    // the demo account's saved allergy is applied and mentioned
    expect(screen.getByText(/الفول السوداني/)).toBeInTheDocument()
  })

  it('sends the question from the home page (?q=) once and cleans the URL', async () => {
    const { router } = open('/chat?q=' + encodeURIComponent('عايز أعمل كشري'))
    expect(await screen.findByRole('heading', { name: 'كشري مصري' }, SLOW)).toBeInTheDocument()
    expect(router.state.location.search).toBe('')
    expect(screen.getAllByText('عايز أعمل كشري')).toHaveLength(1)
  })

  it('asks before throwing something away, and runs it on "yes"', async () => {
    const user = userEvent.setup()
    open()
    await sendMessage(user, 'ارمي الزبادي')

    const card = await screen.findByRole('alertdialog', {}, SLOW)
    expect(within(card).getByText(/مسح كل الكمية من المخزن: زبادي/)).toBeInTheDocument()

    await user.click(within(card).getByRole('button', { name: 'أيوه، نفّذ' }))
    expect(await screen.findByText(/تمام، اتنفذ/)).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
    expect(pantryOf(DEMO).find((i) => i.name === 'زبادي')?.quantity).toBe(0)
  })

  it('keeps a message that hit the quota, without a retry button, and lets you edit it', async () => {
    const user = userEvent.setup()
    open()
    await sendMessage(user, 'عندي فراخ #429')

    expect(await screen.findByText(/حد الاستخدام المجاني/, {}, SLOW)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'ابعت تاني' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'عدّل' }))
    expect(screen.getByLabelText('رسالتك')).toHaveValue('عندي فراخ #429')
  })

  it('offers a retry when the model is busy', async () => {
    const user = userEvent.setup()
    open()
    await sendMessage(user, 'عندي رز #503')
    expect(await screen.findByRole('button', { name: 'ابعت تاني' }, SLOW)).toBeInTheDocument()
  })

  it('clears the conversation after a yes', async () => {
    const user = userEvent.setup()
    open()
    await sendMessage(user, 'أهلاً')
    await screen.findByText(/قولي عندك إيه في المطبخ/, {}, SLOW)

    await user.click(screen.getByRole('button', { name: 'امسح المحادثة' }))
    await user.click(screen.getByRole('button', { name: 'امسح' }))
    expect(await screen.findByRole('heading', { name: 'أهلاً، أنا مطبخك' })).toBeInTheDocument()
  })

  it('never renders raw HTML from an answer', async () => {
    const user = userEvent.setup()
    server.use(
      http.post(api('/chat'), () =>
        HttpResponse.json({
          answer: 'تمام <img src=x onerror="alert(1)"> **جاهز**',
          user_id: DEMO,
        }),
      ),
    )
    const { container } = open()
    await sendMessage(user, 'test')
    expect(await screen.findByText('جاهز')).toBeInTheDocument()
    expect(container.querySelector('img')).toBeNull()
  })
})
