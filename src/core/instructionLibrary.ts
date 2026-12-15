import type { InstructionDefinition } from "./types";

export const instructionLibrary: Record<number, InstructionDefinition> = {
    // ADD instruction
    0: {id: 0, name: 'ADD', steps: [
        {type: 'micro', op: 'mADD'},
    ], allowedAddressingMode: [0,1,2]},
    // STORE instruction
    1: {id: 1, name: 'STORE', steps: [
        {type: 'micro', op: 'WRITE MEM'}
    ], allowedAddressingMode: [1,2]},
    // LOAD instruction
    2: {id: 2, name: 'LOAD', steps: [
        {type: 'micro', op: 'MBR=>ACC'},
    ], allowedAddressingMode: [0,1,2]},
    // HALT instruction
    3: {id: 3, name: 'HALT', steps: [], allowedAddressingMode: []},
    // SUB instruction
    4: {id: 4, name: 'SUB', steps: [
        {type: 'micro', op: 'mSUB'},
    ], allowedAddressingMode: [0,1,2]},
    // MUL instruction
    5: {id: 5, name: 'MUL', steps: [
        {type: 'micro', op: 'mMUL'},
    ], allowedAddressingMode: [0,1,2]},
    // DIV instruction
    6: {id: 6, name: 'DIV', steps: [
        {type: 'micro', op: 'mDIV'},
    ], allowedAddressingMode: [0,1,2]},
    // NOT instruciton
    7: {id: 7, name: 'NOT', steps: [
        {type: 'micro', op: 'notACC'},
    ], allowedAddressingMode: []},
    8: {id: 8, name: 'AND', steps: [
        {type: 'micro', op: 'mAND'},
    ], allowedAddressingMode: [0,1,2]},
    9: {id: 9, name: 'OR', steps: [
        {type: 'micro', op: 'mOR'},
    ], allowedAddressingMode: [0,1,2]},

};

