import { cn } from '../../../utils/cn'

const WIDTH = {
  narrow: 'max-w-3xl',
  content: 'max-w-4xl',
  wide: 'max-w-6xl',
}

export function CustomerPageShell({ children, width = 'wide', className }) {
  return (
    <div
      className={cn(
        'mx-auto w-full px-4 py-6 sm:px-5 sm:py-8 md:px-6 md:py-10',
        WIDTH[width] ?? WIDTH.wide,
        className,
      )}
    >
      {children}
    </div>
  )
}