import { createContext, use, useMemo, useReducer, type Dispatch, type ReactNode } from 'react'
import { SEED_SCHEDULE } from '../data'
import { initialState, reducer, type Action, type Ledger, type StoreState } from '../domain/reservations'
import type { Schedule } from '../domain/session'

type Store = { readonly state: StoreState; readonly dispatch: Dispatch<Action> }

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ children, schedule = SEED_SCHEDULE }: { children: ReactNode; schedule?: Schedule }) {
  const [state, dispatch] = useReducer(reducer, schedule, initialState)
  const store = useMemo(() => ({ state, dispatch }), [state])
  return <StoreContext value={store}>{children}</StoreContext>
}

function useStore(): Store {
  const store = use(StoreContext)
  if (!store) throw new Error('useStore requiere <StoreProvider>')
  return store
}

export function useSchedule(): Schedule {
  return useStore().state.schedule
}

export function useLedger(): Ledger {
  return useStore().state.ledger
}

export type ReserveCommand = Omit<Action, 'type'>

export function useReserve(): (command: ReserveCommand) => void {
  const { dispatch } = useStore()
  return useMemo(() => (command: ReserveCommand) => dispatch({ type: 'RESERVE', ...command }), [dispatch])
}
