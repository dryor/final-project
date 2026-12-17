import { useEffect } from 'react'
import { Outlet, Route, Routes, useLocation } from 'react-router'
import { Header } from './components/Header'
import { ClassesPage } from './pages/ClassesPage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PlansPage } from './pages/PlansPage'
import { ReservePage } from './pages/ReservePage'

function ScrollToTopOnPathChange() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function Layout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <ScrollToTopOnPathChange />
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:ring-2 focus:ring-ring">
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido" className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t">
        <div className="container-page flex flex-wrap justify-between gap-2 py-6 text-xs text-muted-foreground">
          <p>FuerzaFit · Sede San Isidro</p>
          <p>Proyecto final · Desarrollo de Entornos Web</p>
        </div>
      </footer>
    </div>
  )
}

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="planes" element={<PlansPage />} />
        <Route path="clases" element={<ClassesPage />} />
        <Route path="clases/:id" element={<ReservePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
