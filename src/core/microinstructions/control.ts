import type { SimulatorState} from '../types';

export function incrementPc(state: SimulatorState) : SimulatorState {
  return {
    ...state, 
    pc: state.pc + 1,
  }
}

export function halt(state: SimulatorState) : SimulatorState {
  return {
    ...state,
    halted: true,
  }
}

