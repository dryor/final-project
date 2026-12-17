import { Compass } from 'lucide-react'
import { Link } from 'react-router'
import { buttonVariants } from '../components/ui/Button'

export function NotFoundView({ title, message }: { title: string; message: string }) {
  return (
    <div className="container-page grid justify-items-center gap-4 py-24 text-center">
      <title>{`${title} · FuerzaFit`}</title>
      <Compass aria-hidden className="size-10 text-muted-foreground" />
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="max-w-md text-muted-foreground">{message}</p>
      <div className="flex gap-3">
        <Link to="/clases" className={buttonVariants()}>
          Ver clases
        </Link>
        <Link to="/" className={buttonVariants({ variant: 'outline' })}>
          Ir al inicio
        </Link>
      </div>
    </div>
  )
}

export function NotFoundPage() {
  return <NotFoundView title="Página no encontrada" message="Error 404: la dirección no corresponde a ninguna página de FuerzaFit." />
}
