import type { SimulatorState } from "../types"

export function testAcc(state: SimulatorState) : SimulatorState {
  return {
    ...state,
    skipNext: state.acc !== 0, // skip next instruction, if Acc > 0
  }
}

export function testnAcc(state: SimulatorState) : SimulatorState {
  return {
    ...state, 
    skipNext: state.acc === 0 // skip next instruction, if Acc = 0
  }
}

export function compare(state: SimulatorState): SimulatorState {
    return { ...state, sr:{...state.sr, c: state.acc === state.mbr} }
}

export function testCF(state: SimulatorState) : SimulatorState {
    return {...state, skipNext: state.sr["c"]} // skip next instruction, if C = 1
}

export function testnCF(state: SimulatorState) : SimulatorState {
    return {...state, skipNext: !state.sr["c"]} // skip next instruction, if C = 0
}

export function clearSR(state: SimulatorState) : SimulatorState {
  return { ...state, sr: { c:false, v: false, n: false, z: false} }
}

export function setZ(state: SimulatorState) : SimulatorState {
  return { ...state, sr: { ...state.sr, z: true}}
}

export function setN(state: SimulatorState) : SimulatorState {
  return { ...state, sr: { ...state.sr, n: true}}
}

export function setC(state: SimulatorState) : SimulatorState {
  return { ...state, sr: { ...state.sr, c: true}}
}

export function setV(state: SimulatorState) : SimulatorState {
  return { ...state, sr: { ...state.sr, v: true}}
}