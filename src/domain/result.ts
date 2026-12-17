export type Result<T, E> =
  | { readonly kind: 'ok'; readonly value: T }
  | { readonly kind: 'err'; readonly error: E }

export const ok = <T>(value: T): Result<T, never> => ({ kind: 'ok', value })
export const err = <E>(error: E): Result<never, E> => ({ kind: 'err', error })

declare const brand: unique symbol
export type Brand<T, B extends string> = T & { readonly [brand]: B }
