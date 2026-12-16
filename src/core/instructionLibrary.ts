import { incDecInstruction, jumpInstruction, valueInstruction } from "./microinstructions/instructionCreate";
import type { InstructionDefinition } from "./types";

export const instructionLibrary: Record<number, InstructionDefinition> = {
    // ADD instruction
    0: {id: 0, name: 'ADD', modes: valueInstruction('mADD'), usesOperand: true},
    // STORE instruction
    1: {id: 1, name: 'STORE', modes: {1: [
        {type: 'micro', op:'IRadd.=>MBR'},
        {type: 'micro', op:'MBRadd.=>MAR'},
        {type: 'micro', op:'ACC=>MBR'},
        {type: 'micro', op:'WRITE MEM'},
    ], 2: [
        {type: 'micro', op:'IRadd.=>MBR'},
        {type: 'micro', op:'MBRadd.=>MAR'},
        {type: 'micro', op:'READ DATA'},
        {type: 'micro', op:'MBRadd.=>MAR'},
        {type: 'micro', op:'ACC=>MBR'},
        {type: 'micro', op:'WRITE MEM'},       
    ]}, usesOperand: true},
    // LOAD instruction
    2: {id: 2, name: 'LOAD', modes: valueInstruction('MBR=>ACC', [1,2]), usesOperand: true},
    // HALT instruction
    3: {id: 3, name: 'HALT', modes: {0:[{type: 'micro', op: 'HALT'}]}, usesOperand: false},
    // SUB instruction
    4: {id: 4, name: 'SUB', modes: valueInstruction('mSUB'), usesOperand: true},
    // MUL instruction
    5: {id: 5, name: 'MUL', modes: valueInstruction('mMUL'), usesOperand: true},
    // DIV instruction
    6: {id: 6, name: 'DIV', modes: valueInstruction('mDIV'), usesOperand: true},
    // NOT instruciton
    7: {id: 7, name: 'NOT', modes: {0:[{type: 'micro', op: 'notACC'}]}, usesOperand: false},
    8: {id: 8, name: 'AND', modes: valueInstruction('mAND'), usesOperand: true},
    9: {id: 9, name: 'OR', modes: valueInstruction('mOR'), usesOperand: true},
    10: {id: 10, name: 'XOR', modes: valueInstruction('mXOR'), usesOperand: true},
    11: {id: 11, name: 'CMP', modes: valueInstruction('CMP'), usesOperand: true},
    12: {id: 12, name: 'JMP', modes: jumpInstruction(), usesOperand: true},
    13: {id: 13, name: 'JZ', modes: jumpInstruction('testACC'), usesOperand: true},
    14: {id: 14, name: 'JNZ', modes: jumpInstruction('testnACC'), usesOperand: true},
    15: {id: 15, name: 'INC', modes: incDecInstruction('incrementACC'), usesOperand: true},
    16: {id: 16, name: 'DEC', modes: incDecInstruction('decrementACC'), usesOperand: true},
    17: {id: 17, name: 'ROL', modes: {0:[{type: 'micro', op: 'leftShiftACC'}]}, usesOperand: false},
    18: {id: 18, name: 'ROR', modes: {0:[{type: 'micro', op: 'rightShiftACC'}]}, usesOperand: false},
    19: {id: 19, name: 'NOP', modes: {0:[{type: 'micro', op: 'NOP'}]}, usesOperand: false},
    20: {id: 20, name: 'JC', modes: jumpInstruction('testCF'), usesOperand: true},
    21: {id: 21, name: 'JNC', modes: jumpInstruction('testnCF'), usesOperand: true},
    22: {id: 22, name: 'RLV', modes: {0:[{type: 'micro', op: 'leftShiftACCVF'}]}, usesOperand: false},
    23: {id: 23, name: 'RRV', modes: {0:[{type: 'micro', op: 'rightShiftACCVF'}]}, usesOperand: false},
    24: {id: 24, name: 'CLSR', modes: {0:[{type: 'micro', op: 'clearSR'}]}, usesOperand: false},
};

