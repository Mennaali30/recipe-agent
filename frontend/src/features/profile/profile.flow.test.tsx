import { describe, expect, it } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { RouteObject } from 'react-router'
import { tokenStorage } from '@/lib/auth/tokenStorage'
import { renderRoutes, Stub } from '@/test/renderRoute'
import { RequireAuth } from '@/features/auth'
import { profileKeys } from './api/queries'
import { ProfilePage } from './pages/ProfilePage'

const routes: RouteObject[] = [
  { element: <RequireAuth />, children: [{ path: '/profile', element: <ProfilePage /> }] },
  { path: '/login', element: <Stub name="صفحة الدخول" /> },
]
const SLOW = { timeout: 5000 }
const USER = 'u_demo000001'

function open() {
  tokenStorage.set(`mock.${USER}`)
  return renderRoutes(routes, '/profile')
}

describe('profile page', () => {
  it('saves kitchen preferences to the server', async () => {
    const user = userEvent.setup()
    const { queryClient } = open()
    const family = await screen.findByLabelText('عدد أفراد البيت', {}, SLOW)
    expect(family).toHaveValue('4')
    await user.clear(family)
    await user.type(family, '6')
    await user.type(screen.getByLabelText('الميزانية (ج.م)'), '1500')
    await user.selectOptions(screen.getByLabelText('الميزانية دي'), 'weekly')
    await user.type(screen.getByLabelText('حاجات مش بتحبها'), 'باذنجان{Enter}')
    await user.click(screen.getByRole('tab', { name: 'لمشروع أكل' }))
    await user.type(screen.getByLabelText('اسم المشروع'), 'مطبخ ماما')
    await user.click(screen.getByRole('button', { name: 'حفظ التفضيلات' }))

    expect(await screen.findByText('اتحفظ.', {}, SLOW)).toBeInTheDocument()
    expect(queryClient.getQueryData(profileKeys.detail(USER))).toMatchObject({
      family_size: 6,
      budget_egp: 1500,
      budget_period: 'weekly',
      disliked_ingredients: ['باذنجان'],
      mode: 'business',
      business_name: 'مطبخ ماما',
    })
  })

  it('adds and removes allergies without losing form drafts', async () => {
    const user = userEvent.setup()
    open()
    const saved = await screen.findByRole('list', { name: 'الحساسيات المحفوظة' }, SLOW)
    expect(within(saved).getAllByRole('listitem')).toHaveLength(1)

    const family = screen.getByLabelText('عدد أفراد البيت')
    await user.clear(family)
    await user.type(family, '9')

    await user.click(screen.getByRole('button', { name: /سمسم/ }))
    await waitFor(() => expect(within(saved).getAllByRole('listitem')).toHaveLength(2), SLOW)
    expect(screen.getByLabelText('عدد أفراد البيت')).toHaveValue('9')

    await user.click(within(saved).getByRole('button', { name: 'شيل الفول السوداني' }))
    await waitFor(() => expect(within(saved).getAllByRole('listitem')).toHaveLength(1), SLOW)
    expect(within(saved).getByText(/سمسم/)).toBeInTheDocument()
  })

  it('keeps the user logged in on a wrong current password', async () => {
    const user = userEvent.setup()
    const { router } = open()
    await user.type(await screen.findByLabelText('الباسورد الحالي', {}, SLOW), 'not-it-123')
    await user.type(screen.getByLabelText('الباسورد الجديد'), 'brand-new-pass')
    await user.type(screen.getByLabelText('أكّد الباسورد الجديد'), 'brand-new-pass')
    await user.click(screen.getByRole('button', { name: 'حفظ الباسورد' }))

    expect(await screen.findByText('الباسورد الحالي غلط.', {}, SLOW)).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/profile')
    expect(tokenStorage.get()).not.toBeNull()
    // only the wrong field is emptied; the new password is still there
    expect(screen.getByLabelText('الباسورد الحالي')).toHaveValue('')
    expect(screen.getByLabelText('الباسورد الجديد')).toHaveValue('brand-new-pass')
    expect(screen.getByLabelText('أكّد الباسورد الجديد')).toHaveValue('brand-new-pass')
  })

  it('changes the password with the right current one', async () => {
    const user = userEvent.setup()
    open()
    await user.type(await screen.findByLabelText('الباسورد الحالي', {}, SLOW), 'demo1234')
    await user.type(screen.getByLabelText('الباسورد الجديد'), 'brand-new-pass')
    await user.type(screen.getByLabelText('أكّد الباسورد الجديد'), 'brand-new-pass')
    await user.click(screen.getByRole('button', { name: 'حفظ الباسورد' }))
    expect(await screen.findByText('الباسورد اتغيّر.', {}, SLOW)).toBeInTheDocument()
  })

  it('resets preferences after confirming, and re-seeds the form', async () => {
    const user = userEvent.setup()
    open()
    expect(await screen.findByLabelText('عدد أفراد البيت', {}, SLOW)).toHaveValue('4')
    await user.click(screen.getByRole('button', { name: 'رجّع التفضيلات للأول' }))
    await user.click(
      within(screen.getByRole('group', { name: /تأكيد/ })).getByRole('button', { name: 'أيوه' }),
    )
    expect(await screen.findByText('رجّعنا التفضيلات للأول.', {}, SLOW)).toBeInTheDocument()
    expect(screen.getByLabelText('عدد أفراد البيت')).toHaveValue('')
  })
})
