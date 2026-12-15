import { useEffect } from 'react'

const DEFAULT_DESCRIPTION =
  'Search medicines and find nearby pharmacies with availability information on MediReach.'

export function PageMeta({ title, description = DEFAULT_DESCRIPTION }) {
  useEffect(() => {
    const previousTitle = document.title
    const previousDescription = document.querySelector('meta[name="description"]')?.getAttribute('content')

    document.title = title ? `${title} | MediReach` : 'MediReach — Find medicines near you'

    const meta = document.querySelector('meta[name="description"]')
    if (meta) {
      meta.setAttribute('content', description)
    }

    return () => {
      document.title = previousTitle || 'MediReach'
      if (meta && previousDescription) {
        meta.setAttribute('content', previousDescription)
      }
    }
  }, [title, description])

  return null
}