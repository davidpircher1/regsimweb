import { microStep } from "./decoder"
import type { SimulatorState } from "./types"

export const HISTORY_LENGTH: number = 2000 as const

export interface Simulator {
    current: SimulatorState
    history: SimulatorState[] // 2000 states
}


export function stepForward(sim: Simulator): Simulator {
    // check for halted
    if(sim.current.halted) {
        return sim
        //throw new Error("Program is halted!")
    }

    // old history + current state at the end
    let history = [...sim.history, sim.current]

    // history too long, drop the oldest state
    if (history.length > HISTORY_LENGTH) {
        history = history.slice(1)
    }

    // new Simulator object
    return {
        current: microStep(sim.current),
        history: history
    }
} 


export function stepBack(sim: Simulator) : Simulator {
    // history empty, return with no change
    if(sim.history.length === 0) {
        return sim
    }

    return {
        current: sim.history[sim.history.length - 1], // put last state as current
        history: sim.history.slice(0, -1) // remove last state
    }
}

export function instructionStepForward(sim: Simulator) : Simulator {
    let newSim = sim

    // go through instruction list and execute them
    do {
        // save history and current
        newSim = stepForward(newSim)
    } while (newSim.current.microStepIndex !== 0 && !newSim.current.halted);

    return newSim
}


export function instructionStepBack(sim: Simulator) : Simulator {
    let newSim = sim
    
    // go through instruction list backwards until history length > 0
    do {
        newSim = stepBack(newSim)
    } while (newSim.current.microStepIndex !== 0 && newSim.history.length > 0) // going backwards in mirco inst. list untill its not index 0,

    return newSim
}

