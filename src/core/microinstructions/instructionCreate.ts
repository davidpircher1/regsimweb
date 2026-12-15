import { readOperand } from "../addressingLibrary";
import type { InstructionStep } from "../types";


// creating instruction with microinstruction and mode together
export function valueInstruction(op: string, allowedModes: (0|1|2)[] = [0,1,2]) : Partial<Record<0 | 1 | 2, InstructionStep[]>> {
    const Step: InstructionStep = { type:'micro', op} // get the microinstruction

    const result: Partial<Record<0 | 1 | 2, InstructionStep[]>> = {};

    for (const mode of allowedModes) {
        result[mode] = [...readOperand[mode], Step];
    }

    return result;
}

export function incDecInstruction(op: string) : Partial<Record<0 | 1 | 2, InstructionStep[]>> {
    const Step: InstructionStep = { type:'micro', op} // get the microinstruction
    return  {
        0: [Step], // immidiate mode
        1: [...readOperand[1],
            { type:'micro', op: 'MBR=>ACC'},
            Step,
            { type:'micro', op: 'ACC=>MBR'},
            { type:'micro', op: 'MBR=>ACC'},
            { type:'micro', op: 'WRITE MEM'}
        ], // direct mode
        2: [...readOperand[2], 
            { type:'micro', op: 'MBR=>ACC'},
            Step,
            { type:'micro', op: 'ACC=>MBR'},
            { type:'micro', op: 'MBR=>ACC'},
            { type:'micro', op: 'WRITE MEM'}
        ] // non-direct mode
    }
}

export function jumpInstruction(test?: string) : Partial<Record<0 | 1 | 2, InstructionStep[]>>  {
    // JZ, JNZ, JC, JNC with test
    if(test) {
        return {
            0: [
                { type:'micro', op: 'IRadd.=>MBR'},
                { type:'micro', op: test},
                { type:'micro', op: 'MBRadd.=>PC'},
            ]
        } 
    } 

    // JMP no test 
    return {
        0: [
            { type:'micro', op: 'IRadd.=>MBR'},
            { type:'micro', op: 'MBRadd.=>PC'},
        ]
    } 
}