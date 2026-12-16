import {pcToMar, mbrToIr} from './microinstructions/dataMovement';
import type { SimulatorState, Instruction, InstructionStep } from './types';
import { incrementPc } from './microinstructions/control';
import { readInstructionMem } from './microinstructions/memory';
import { microOps } from './microinstructions';
import { instructionLibrary } from './instructionLibrary';

const operandBits = 24;
const addressingBits = 2;
const opcodeBits = 6;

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

export function fetchCycle(state: SimulatorState) : {state: SimulatorState, instruction: Instruction} {
    let currentState = state;

    // Load Program counter to memory address reg.
    currentState = pcToMar(currentState);

    // Read memory value from Mar and load it in to memory bus reg.
    currentState = readInstructionMem(currentState);

    // Load Mem. bus. reg. into Instruction reg.
    currentState = mbrToIr(currentState);

    // Increment Program counter for next run
    currentState = incrementPc(currentState)

    // Decode instruction - return opcode, address mode, operand
    let decodedInstruction = decode(currentState.ir)

    // Return state and instruction 
    return { 
        state: currentState,
        instruction: decodedInstruction
    }
        
}

// run 1 microinstruction
export function runStep(step: InstructionStep, state: SimulatorState, mode: number) : SimulatorState {
    // test wasnt good, skip step
    if(state.skipNext) {
        return {...state, skipNext: false}
    }

    if(step.type === "micro") {
        // microinstruction
        return microOps[step.op](state); // call function from microOps table with 1 argument (state)
    } else {
        // own instruction - recursive run 
        return executeInstruction(step.instructionId, state, mode); // recursive run for microinstructions of our self-created instrunction
    }
}

// helping function to run through micro instructions
function runSteps(steps: InstructionStep[], state: SimulatorState, mode: number) : SimulatorState {
    let current = state;

    for(let step of steps) {
        current = runStep(step, current, mode);
    }

    return current; // return state 
}

// run instruction 
export function executeInstruction(opcode: number, state: SimulatorState, mode: number) : SimulatorState {
    let instruction = instructionLibrary[opcode]; // selecting instruction from lib
    let newState = state;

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

    // executing micro instructions 
    newState = runSteps(steps, newState, key);

    return newState;
}


export function runInstructions(state: SimulatorState) : SimulatorState {
    const { state: afterFetch, instruction } = fetchCycle(state); // Fetch

    let current = afterFetch; 

    // execute instruction and return state :)
    return executeInstruction(instruction.opcode, current, instruction.addressing);
}