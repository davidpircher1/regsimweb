import type { SimulatorState, Instruction } from './types';
import { microOps } from './microinstructions';
import { instructionLibrary } from './instructionLibrary';

const operandBits = 24 as const;
const addressingBits = 2 as const;
const opcodeBits = 6 as const;

export const fetchSteps = ['PC=>MAR', 'READ MEM', 'MBR=>IR', 'INCREMENT PC'] as const // fetch cycle microinstructions as const


export function decode(instruction: number): Instruction {
    const opcode = instruction & ((1 << opcodeBits) - 1); // get number through mask
    const addressing = (instruction >> opcodeBits) & ((1 << addressingBits) - 1); // same thing here, but we need shift opcode bits away

    let operand = instruction >>> (opcodeBits + addressingBits); // logic shift to prevent copying highest bit by neg. number, interprets wrong neg. numbers with >>

    const signBit = 1 << (operandBits - 1);   // comparison of highest bit, if the number is positive or negative

    if (operand & signBit) {
        // if it is true - the number is negative 
        operand = operand - (1 << operandBits); // we sub 1 left-bit bigger number and our result will be negative (0 bits) 
    }

    return { opcode, addressing, operand };
}

export function encode(instruction: Instruction): number {
    const maskedOperand = instruction.operand & ((1 << operandBits) - 1); // mask is 1 moved to end, it gives us 1 000, then minus 1 => 0 111 

    // glute everything together
    return (maskedOperand << (opcodeBits + addressingBits))
         | (instruction.addressing << opcodeBits)
         | instruction.opcode;
}


// run through microinstructions
export function runInstructions(state: SimulatorState) : SimulatorState {
    let newState = state

    // go through instruction list and execute them
    do {
        newState = microStep(newState)

    } while (newState.microStepIndex !== 0 && !newState.halted);

    return newState
}


// this return array of microinstructions, call it after decode
export function expandSteps(opcode: number, mode: number) : string[] {
    let instruction = instructionLibrary[opcode]; // selecting instruction from lib
    const result: string[] = [] 
 
    if(!instruction) {
        throw new Error("This instruction is undefined!")
    }

    // if function doesnt use operand, use mode 0 as default, then cast it to 0|1|2
    const key = (instruction.usesOperand ? mode : 0) as 0 | 1 | 2
    // select microinstructions with proper mode
    const steps = instruction.modes[key]; 

    if (!steps) {
        // undefined mode, means error
        throw new Error("This instruction doesnt have this type of mode!"); 
    }

    steps.forEach((value) => {
        if (value.type === 'micro') {
            // normal microinstruction
            result.push(value.op)
        } else {
            // own instruction, recursive call
            result.push(...expandSteps(value.instructionId, key))
        }
    })

    return result
}


// execution of microninstructions
export function microStep(state: SimulatorState) : SimulatorState {
    let newState: SimulatorState
    const step = state.microSteps[state.microStepIndex]

    // halted, doing nothing
    if (state.halted) {
        return state
    }

    // test wasnt good, skip step
    if(state.skipNext) {
        newState = {...state, skipNext: false, microStepIndex: state.microStepIndex +1}
    }
    else if (step === 'DECODE') {
        // decode
        const instruction = decode(state.ir)
        newState = {...state, 
            microSteps: [...state.microSteps, ...expandSteps(instruction.opcode, instruction.addressing)], 
            microStepIndex: state.microStepIndex+1
        }
    } 
    else {
        // microinstruction execution
        const executed = microOps[step](state)
        newState = {...executed, microStepIndex: executed.microStepIndex + 1}
    }

    // we run out of microinstructions
    if(newState.microStepIndex >= newState.microSteps.length) {
        newState = {...newState, microSteps: [...fetchSteps, 'DECODE'], microStepIndex: 0}
    }

    return newState
}