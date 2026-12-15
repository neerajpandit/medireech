import { CustomerPageShell } from '../components/CustomerPageShell'
import { PageMeta } from '../components/PageMeta'

export function CustomerInfoPage({ title, description, children }) {
  return (
    <>
      <PageMeta title={title} description={description} />
      <CustomerPageShell width="narrow" className="py-12 md:py-16">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">{title}</h1>
        <div className="mt-3 h-1 w-12 rounded-full bg-primary" aria-hidden="true" />
        <div className="mt-8 space-y-4 text-base leading-relaxed text-muted">{children}</div>
      </CustomerPageShell>
    </>
  )
}