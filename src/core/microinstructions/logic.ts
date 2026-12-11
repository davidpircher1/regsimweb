import type { SimulatorState } from "../types"

export function notAcc(state: SimulatorState) : SimulatorState {
  return {
    ...state,
    acc: ~state.acc,
  }
}

export function leftShiftAcc(state: SimulatorState) : SimulatorState {
    return {
        ...state,
        acc: state.acc << 1,
    }
}

export function rightShiftAcc(state: SimulatorState) : SimulatorState {
    return {
        ...state,
        acc: state.acc >> 1,
    }
}

export function mAnd(state: SimulatorState): SimulatorState {
  return { ...state, acc: state.acc & state.mbr };
}

export function mOr(state: SimulatorState): SimulatorState {
  return { ...state, acc: state.acc | state.mbr };
}

export function mXor(state: SimulatorState): SimulatorState {
  return { ...state, acc: state.acc ^ state.mbr };
}

export function leftShiftAccVbit(state: SimulatorState) : SimulatorState {
  // this function put acc MSB to the Vbit and put Vbit to the ACC LSB 
  const accMostSigBit = state.acc >>> 31 // logic shift to the right, so we can get the most sig. bit
  
  return { ...state, acc: state.acc << 1 | Number(state.sr.v), sr: { ...state.sr, v: accMostSigBit === 1 } } // swap bits
}

export function rightShiftAccVbit(state: SimulatorState) : SimulatorState {
  // this function put V bit into the acc MSB and put acc LSB to Vbit
  const accLeastSigBit = state.acc & 1 // mask with 1, to get LSB

  return { ...state, acc: state.acc >>> 1 | Number(state.sr.v) << 31, sr: { ...state.sr, v: accLeastSigBit === 1} } // bit swap
}
