import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../../lib/cn'

export type RadioOption<T extends string> = {
  readonly value: T
  readonly label: ReactNode
  readonly ariaLabel?: string
  readonly disabled?: boolean
}

type Appearance = 'segmented' | 'list'

export type RadioGroupProps<T extends string> = {
  label: string
  value: T
  options: readonly RadioOption<T>[]
  onChange: (value: T) => void
  appearance?: Appearance
  orientation?: 'horizontal' | 'vertical'
  className?: string
  optionClassName?: string
}

const NEXT_KEYS = new Set(['ArrowRight', 'ArrowDown'])
const PREV_KEYS = new Set(['ArrowLeft', 'ArrowUp'])

export function RadioGroup<T extends string>({
  label,
  value,
  options,
  onChange,
  appearance = 'segmented',
  orientation = 'horizontal',
  className,
  optionClassName,
}: RadioGroupProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const enabled = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0)
  const checkedIndex = options.findIndex((o) => o.value === value)
  const tabbable = checkedIndex >= 0 && !options[checkedIndex]?.disabled ? checkedIndex : (enabled[0] ?? -1)

  function select(index: number) {
    const option = options[index]
    if (!option) return
    onChange(option.value)
    refs.current[index]?.focus()
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const position = enabled.indexOf(tabbable)
    if (position < 0) return
    let target: number | undefined
    if (NEXT_KEYS.has(event.key)) target = enabled[(position + 1) % enabled.length]
    else if (PREV_KEYS.has(event.key)) target = enabled[(position - 1 + enabled.length) % enabled.length]
    else if (event.key === 'Home') target = enabled[0]
    else if (event.key === 'End') target = enabled[enabled.length - 1]
    if (target === undefined) return
    event.preventDefault()
    select(target)
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-orientation={orientation}
      onKeyDown={onKeyDown}
      className={cn(
        appearance === 'segmented'
          ? 'inline-flex gap-1 rounded-lg bg-muted p-1'
          : 'grid gap-1',
        orientation === 'vertical' && appearance === 'segmented' && 'flex-col',
        className,
      )}
    >
      {options.map((option, index) => {
        const checked = option.value === value
        return (
          <button
            key={option.value}
            ref={(el) => {
              refs.current[index] = el
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={option.ariaLabel}
            disabled={option.disabled}
            tabIndex={index === tabbable ? 0 : -1}
            onClick={() => select(index)}
            className={cn(
              'outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40',
              appearance === 'segmented'
                ? cn(
                    'inline-flex items-center justify-center rounded-md px-3 py-1.5 text-sm font-medium',
                    checked
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground',
                  )
                : cn(
                    'flex items-center gap-3 rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent',
                    checked && 'font-medium',
                  ),
              optionClassName,
            )}
          >
            {appearance === 'list' && (
              <span
                aria-hidden
                className={cn(
                  'grid size-4 shrink-0 place-items-center rounded-full border',
                  checked ? 'border-primary' : 'border-input',
                )}
              >
                {checked && <span className="size-2 rounded-full bg-primary" />}
              </span>
            )}
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
