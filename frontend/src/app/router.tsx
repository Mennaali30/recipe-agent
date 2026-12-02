import { createBrowserRouter } from 'react-router'
import { RootLayout } from './RootLayout'
import { NotFoundPage, ShowcasePage } from './lazyPages'

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { index: true, element: <ShowcasePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
