import { useCallback, useEffect, useReducer } from 'react'
import type { Atom, Bond, BondOrder, ElementSymbol, Molecule, Vec3 } from '../types'
import {
  bondLength,
  canAddBond,
  canSetBondOrder,
  createId,
  freeValence,
  molecularFormula,
} from '../lib/chemistry'
import { attachmentPosition, freePosition } from '../lib/layout'

export interface ToastMessage {
  id: number
  message: string
  tone: 'ok' | 'warn' | 'info'
}

interface BuilderState {
  molecule: Molecule
  selectedAtomId: string | null
  selectedBondId: string | null
  bondOrder: BondOrder
  toast: ToastMessage | null
  toastSeq: number
}

type Action =
  | { type: 'addAtom'; el: ElementSymbol }
  | { type: 'selectAtom'; id: string }
  | { type: 'selectBond'; id: string }
  | { type: 'setBondOrder'; order: BondOrder }
  | { type: 'delete' }
  | { type: 'clear' }
  | { type: 'saturate' }
  | { type: 'relax'; positions: Record<string, Vec3> }
  | { type: 'toast'; message: string; tone: ToastMessage['tone'] }
  | { type: 'dismissToast' }

const EMPTY: Molecule = { atoms: [], bonds: [] }

const initialState: BuilderState = {
  molecule: EMPTY,
  selectedAtomId: null,
  selectedBondId: null,
  bondOrder: 1,
  toast: null,
  toastSeq: 0,
}

function makeToast(state: BuilderState, message: string, tone: ToastMessage['tone']): Pick<BuilderState, 'toast' | 'toastSeq'> {
  const seq = state.toastSeq + 1
  return { toast: { id: seq, message, tone }, toastSeq: seq }
}

function bondName(order: BondOrder): string {
  return order === 1 ? 'single' : order === 2 ? 'double' : 'triple'
}

function reducer(state: BuilderState, action: Action): BuilderState {
  switch (action.type) {
    case 'addAtom': {
      const ids = state.molecule.atoms.map((atom) => atom.id)
      const atomId = createId('a', ids)
      const centerId = state.selectedAtomId
      const atom: Atom = { id: atomId, el: action.el, pos: freePosition(state.molecule) }
      let molecule: Molecule = { ...state.molecule, atoms: [...state.molecule.atoms, atom] }
      let selectedBondId: string | null = null
      let toast: ToastMessage | null = null
      if (centerId) {
        const check = canAddBond(molecule, centerId, atomId, state.bondOrder)
        if (check.ok) {
          const placed: Atom = {
            ...atom,
            pos: attachmentPosition(state.molecule, centerId, action.el, state.bondOrder),
          }
          const newBond: Bond = {
            id: createId('b', state.molecule.bonds.map((bond) => bond.id)),
            a: centerId,
            b: atomId,
            order: state.bondOrder,
          }
          molecule = {
            atoms: molecule.atoms.map((item) => (item.id === atomId ? placed : item)),
            bonds: [...state.molecule.bonds, newBond],
          }
        } else {
          toast = makeToast(state, check.reason ?? 'Cannot bond to the selected atom.', 'warn').toast
        }
      }
      return {
        ...state,
        molecule,
        selectedAtomId: atomId,
        selectedBondId,
        toast,
        toastSeq: toast ? state.toastSeq + 1 : state.toastSeq,
      }
    }
    case 'selectAtom': {
      if (state.selectedAtomId === action.id) {
        return { ...state, selectedAtomId: null, selectedBondId: null }
      }
      if (!state.selectedAtomId) {
        return { ...state, selectedAtomId: action.id, selectedBondId: null }
      }
      const existingBond = state.molecule.bonds.find(
        (bond) =>
          (bond.a === state.selectedAtomId && bond.b === action.id) ||
          (bond.b === state.selectedAtomId && bond.a === action.id),
      )
      if (existingBond) {
        return { ...state, selectedAtomId: null, selectedBondId: existingBond.id }
      }
      const check = canAddBond(state.molecule, state.selectedAtomId, action.id, state.bondOrder)
      if (!check.ok) {
        return {
          ...state,
          selectedAtomId: action.id,
          selectedBondId: null,
          ...makeToast(state, check.reason ?? 'Bond not allowed.', 'warn'),
        }
      }
      const newBond: Bond = {
        id: createId('b', state.molecule.bonds.map((bond) => bond.id)),
        a: state.selectedAtomId,
        b: action.id,
        order: state.bondOrder,
      }
      return {
        ...state,
        molecule: { ...state.molecule, bonds: [...state.molecule.bonds, newBond] },
        selectedAtomId: action.id,
        selectedBondId: null,
        ...makeToast(state, `Formed a ${bondName(state.bondOrder)} bond.`, 'ok'),
      }
    }
    case 'selectBond':
      return { ...state, selectedBondId: action.id, selectedAtomId: null }
    case 'setBondOrder': {
      if (state.selectedBondId) {
        const check = canSetBondOrder(state.molecule, state.selectedBondId, action.order)
        if (!check.ok) {
          return { ...state, ...makeToast(state, check.reason ?? 'Bond order not allowed.', 'warn') }
        }
        return {
          ...state,
          bondOrder: action.order,
          molecule: {
            ...state.molecule,
            bonds: state.molecule.bonds.map((bond) =>
              bond.id === state.selectedBondId ? { ...bond, order: action.order } : bond,
            ),
          },
          ...makeToast(state, `Bond set to ${bondName(action.order)}.`, 'ok'),
        }
      }
      return { ...state, bondOrder: action.order }
    }
    case 'delete': {
      if (state.selectedBondId) {
        return {
          ...state,
          molecule: {
            ...state.molecule,
            bonds: state.molecule.bonds.filter((bond) => bond.id !== state.selectedBondId),
          },
          selectedBondId: null,
          ...makeToast(state, 'Bond deleted.', 'info'),
        }
      }
      if (state.selectedAtomId) {
        return {
          ...state,
          molecule: {
            atoms: state.molecule.atoms.filter((atom) => atom.id !== state.selectedAtomId),
            bonds: state.molecule.bonds.filter(
              (bond) => bond.a !== state.selectedAtomId && bond.b !== state.selectedAtomId,
            ),
          },
          selectedAtomId: null,
          ...makeToast(state, 'Atom deleted.', 'info'),
        }
      }
      return { ...state, ...makeToast(state, 'Select an atom or bond to delete.', 'info') }
    }
    case 'clear':
      return { ...initialState, ...makeToast(state, 'Workspace cleared.', 'info') }
    case 'saturate': {
      let working = state.molecule
      let added = 0
      const heavy = working.atoms.filter((atom) => atom.el !== 'H')
      for (const atom of heavy) {
        let guard = 0
        while (freeValence(working, atom.id) > 0 && guard < 8) {
          const hid = createId('h', working.atoms.map((item) => item.id))
          const pos = attachmentPosition(working, atom.id, 'H', 1)
          working = {
            atoms: [...working.atoms, { id: hid, el: 'H', pos }],
            bonds: [
              ...working.bonds,
              { id: createId('b', working.bonds.map((bond) => bond.id)), a: atom.id, b: hid, order: 1 },
            ],
          }
          added += 1
          guard += 1
        }
      }
      return {
        ...state,
        molecule: working,
        ...makeToast(
          state,
          added > 0
            ? `Saturated ${added} valence slot${added === 1 ? '' : 's'} with hydrogen.`
            : 'Every heavy atom already has a full valence shell.',
          added > 0 ? 'ok' : 'info',
        ),
      }
    }
    case 'relax': {
      return {
        ...state,
        molecule: {
          ...state.molecule,
          atoms: state.molecule.atoms.map((atom) =>
            action.positions[atom.id] ? { ...atom, pos: action.positions[atom.id] } : atom,
          ),
        },
      }
    }
    case 'toast':
      return { ...state, ...makeToast(state, action.message, action.tone) }
    case 'dismissToast':
      return { ...state, toast: null }
    default:
      return state
  }
}

export function useBuilder() {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    if (!state.toast) return
    const timer = window.setTimeout(() => dispatch({ type: 'dismissToast' }), 3200)
    return () => window.clearTimeout(timer)
  }, [state.toast])

  const addAtom = useCallback((el: ElementSymbol) => dispatch({ type: 'addAtom', el }), [])
  const selectAtom = useCallback((id: string) => dispatch({ type: 'selectAtom', id }), [])
  const selectBond = useCallback((id: string) => dispatch({ type: 'selectBond', id }), [])
  const setBondOrder = useCallback((order: BondOrder) => dispatch({ type: 'setBondOrder', order }), [])
  const deleteSelected = useCallback(() => dispatch({ type: 'delete' }), [])
  const clear = useCallback(() => dispatch({ type: 'clear' }), [])
  const saturate = useCallback(() => dispatch({ type: 'saturate' }), [])
  const relax = useCallback(
    (positions: Record<string, Vec3>) => dispatch({ type: 'relax', positions }),
    [],
  )
  const notify = useCallback(
    (message: string, tone: ToastMessage['tone'] = 'info') => dispatch({ type: 'toast', message, tone }),
    [],
  )
  const dismissToast = useCallback(() => dispatch({ type: 'dismissToast' }), [])

  return {
    molecule: state.molecule,
    selectedAtomId: state.selectedAtomId,
    selectedBondId: state.selectedBondId,
    bondOrder: state.bondOrder,
    toast: state.toast,
    formula: molecularFormula(state.molecule),
    addAtom,
    selectAtom,
    selectBond,
    setBondOrder,
    deleteSelected,
    clear,
    saturate,
    relax,
    notify,
    dismissToast,
  }
}

export type BuilderApi = ReturnType<typeof useBuilder>

export { bondLength }
