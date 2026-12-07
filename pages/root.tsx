/*
 * Copyright 2026 Adam Comer
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router'
import { HeroUIProvider } from '@heroui/system'
import { ToastProvider } from '@heroui/toast'

import type { Route } from './+types/root'
import { ErrorPage } from './ErrorPage'
import favicon from './favicon.ico'
import './style.css'

export const links: Route.LinksFunction = () => [
  { rel: 'icon', href: favicon },
  { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
  { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
  {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Noto+Sans:ital,wght@0,100..900;1,100..900&display=swap'
  },
  {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Mono:wght@100..900&display=swap'
  }
]

// Errors are caught by this route's ErrorBoundary, and React Router only renders meta for
// routes up to the boundary, so error pages get their meta here rather than from the child.
export const meta: Route.MetaFunction = ({ error }) => {
  if (!error) {
    return []
  }

  const notFound = isRouteErrorResponse(error) && error.status === 404
  return [
    { title: `${notFound ? 'Page Not Found' : 'Error'} | Linguistics Tree Solver` },
    { name: 'robots', content: 'noindex' }
  ]
}

export const Layout = ({ children }: { children: React.ReactNode }) => (
  <html lang='en'>
    <head>
      <meta charSet='utf-8' />
      <meta name='viewport' content='width=device-width, initial-scale=1' />
      <Meta />
      <Links />
      {import.meta.env.PROD && (
        <script
          defer
          src='https://static.cloudflareinsights.com/beacon.min.js'
          data-cf-beacon='{"token": "4a8f4dcd24dd44de90aff09a966bb224"}'
        ></script>
      )}
    </head>
    <body>
      <HeroUIProvider>
        <ToastProvider />
        <div className='max-w-screen-2xl mx-auto p-4 2xl:p-8'>{children}</div>
      </HeroUIProvider>
      <ScrollRestoration />
      <Scripts />
    </body>
  </html>
)

const App = () => <Outlet />

export default App

export const ErrorBoundary = ({ error, params }: Route.ErrorBoundaryProps) => {
  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <ErrorPage
        status={404}
        title={params.workspace ? 'Workspace Not Found' : 'Page Not Found'}
        description={
          params.workspace
            ? "We couldn't find a workspace at this link. Check that the URL was copied in full, or start a new tree from the home page."
            : "This URL doesn't parse. No rule in our grammar derives it, so there's no tree to show here."
        }
      />
    )
  }

  if (isRouteErrorResponse(error)) {
    return (
      <ErrorPage
        status={error.status}
        title={error.statusText || 'Something Went Wrong'}
        description='Something went wrong while loading this page. Please try again in a moment.'
      />
    )
  }

  return (
    <ErrorPage
      status={500}
      title='Something Went Wrong'
      description='An unexpected error occurred while loading this page. Please try again in a moment.'
    />
  )
}
