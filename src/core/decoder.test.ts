// core/decoder.test.ts
import { describe, it, expect } from 'vitest';
import { createTestState } from './testHelpers';
import { runInstructions, encode, decode } from './decoder';
import { writeDataMem } from './microinstructions/memory';
import { expandSteps, microStep } from './decoder';

describe('runInstructions', () => {
    it('ADD with address mode 0', () => {
        const state = createTestState();
        state.pc = 2;
        state.acc = 5;
        // opcode=0, addressing=0, operand=10
        state.instructionMemory[2] = { value: encode({ opcode: 0, addressing: 0, operand: 10 }), breakpoint: false };

        const result = runInstructions(state);

        expect(result.acc).toBe(15);  // it should add value from operand
        expect(result.pc).toBe(3);
    });

    it('ADD with address mode 1', () => {
        const state = createTestState();
        state.pc = 2;
        state.acc = 5;
        state.instructionMemory[2] = { value: encode({ opcode: 0, addressing: 1, operand: 7 }), breakpoint: false };
        state.dataMemory[7] = { value: 100, breakpoint: false };   // it should add this value from address 7

        const result = runInstructions(state);

        expect(result.acc).toBe(105);
    });

    it('not allowed address mode', () => {
        const state = createTestState();
        state.pc = 2;
        state.instructionMemory[2] = { value: encode({ opcode: 10, addressing: 3, operand: 0 }), breakpoint: false };

        expect(() => runInstructions(state)).toThrow();
    });

    it('writeMem test', () => {
        const state = createTestState();
        state.mar = 5;
        state.mbr = 42;
        state.dataMemory[5] = { value: 0, breakpoint: false };   

        const result = writeDataMem(state);

        expect(result.dataMemory[5].value).toBe(42);
        expect(result.dataMemory[4]).toEqual(state.dataMemory[4]);   // other memory cells unchanged
        expect(state.dataMemory[5].value).toBe(0); 
    });

    it('encode/decode round-trip pre záporné operandy pri rôznych addressing módoch', () => {
    for (const addressing of [0, 1, 2]) {
        for (const operand of [-8, -3, -100, 0, 7, 100]) {
            const raw = encode({ opcode: 0, addressing, operand });
            const result = decode(raw);
            expect(result.operand).toBe(operand);
            expect(result.addressing).toBe(addressing);
            expect(result.opcode).toBe(0);
        }
    }
    });

    it('LOAD with address mode 2', () => {
        const state = createTestState();
        state.pc = 2;
        state.instructionMemory[2] = { value: encode({ opcode: 2, addressing: 2, operand: 7 }), breakpoint: false };
        state.dataMemory[7] = { value: 8, breakpoint: false };   // it should read value 8 as the next address
        state.dataMemory[8] = { value: 100, breakpoint: false };   // it should read value 100 to acc

        const result = runInstructions(state);

        expect(result.acc).toBe(100);
        expect(result.mar).toBe(8);
    });

    it('LOAD with address mode 0', () => {
        const state = createTestState();
        state.pc = 2;
        state.instructionMemory[2] = { value: encode({ opcode: 2, addressing: 0, operand: 7 }), breakpoint: false };
        expect(() => runInstructions(state)).toThrow("doesnt have this type of mode");
    });


    it('STORE with address mode 2', () => {
        const state = createTestState();
        state.acc = 4;
        state.pc = 2;
        state.instructionMemory[2] = { value: encode({ opcode: 1, addressing: 2, operand: 7 }), breakpoint: false };
        state.dataMemory[7] = { value: 8, breakpoint: false };   // it should read value 8 as the next address

        const result = runInstructions(state); 

        expect(result.dataMemory[8].value).toBe(4)
    });


    it('JMP instruction', () => {
        const state = createTestState();
        state.pc = 2;
        state.instructionMemory[2] = { value: encode({ opcode: 12, addressing: 0, operand: 15 }), breakpoint: false };

        const result = runInstructions(state); 

        expect(result.pc).toBe(15)
    });

    it('HALT instruction', () => {
        const state = createTestState();
        state.pc = 2;
        state.instructionMemory[2] = { value: encode({ opcode: 3, addressing: 0, operand: 0 }), breakpoint: false };

        const result = runInstructions(state); 

        expect(result.halted).toBe(true)
    });

    it('RLV 33 times returns ACC and V to original state', () => {
        let state = createTestState();
        state.instructionMemory[2] = { value: encode({ opcode: 22, addressing: 0, operand: 0 }), breakpoint: false };
        state.acc = 0b1011001;
        state.sr = { ...state.sr, v: true };

        for (let i = 0; i < 33; i++) {
            state.pc = 2;
            state = runInstructions(state);
        }

        expect(state.acc).toBe(0b1011001);
        expect(state.sr.v).toBe(true);
    });

    it('JZ instruction', () => {
        const state = createTestState();
        state.pc = 2;
        //state.acc = 11; acc is set by default to 0.
        state.instructionMemory[2] = { value: encode({ opcode: 13, addressing: 0, operand: 15 }), breakpoint: false };

        const result = runInstructions(state); 

        expect(result.pc).toBe(15)
    });


    it('JNZ instruction', () => {
        const state = createTestState();
        state.pc = 2;
        state.acc = 11;
        state.instructionMemory[2] = { value: encode({ opcode: 14, addressing: 0, operand: 15 }), breakpoint: false };

        const result = runInstructions(state); 

        expect(result.pc).toBe(15)
    });


    it('JC instruction', () => {
        const state = createTestState();
        state.pc = 2;
        state.sr.c = false
        state.instructionMemory[2] = { value: encode({ opcode: 20, addressing: 0, operand: 15 }), breakpoint: false };

        const result = runInstructions(state); 

        expect(result.pc).toBe(15)
    });


    it('JNC instruction', () => {
        const state = createTestState();
        state.pc = 2;
        state.sr.c = true
        state.instructionMemory[2] = { value: encode({ opcode: 21, addressing: 0, operand: 15 }), breakpoint: false };

        const result = runInstructions(state); 
        
        expect(result.pc).toBe(15)
    });

    it('expandSteps ADD with address mode 1', () => {
        expect(expandSteps(0, 1)).toEqual([
            'IRadd.=>MBR', 'MBRadd.=>MAR', 'READ DATA', 'mADD'
        ])
    })


it('microStep ADD mode 1 equals runInstructions after 9 steps', () => {
    let state = createTestState()

    // ADD 5 in direct mode: ACC = ACC + dataMemory[5]
    state.instructionMemory[0] = { value: encode({ opcode: 0, addressing: 1, operand: 5 }), breakpoint: false }
    state.dataMemory[5] = { value: 7, breakpoint: false }
    state.acc = 3
    
    // same instruction step by step: 4 fetch + DECODE + 4 ADD steps = 9
    let stepped = state
    for (let i = 0; i < 9; i++) {
        stepped = microStep(stepped)
    }

    expect(stepped.acc).toBe(10)          // 3 + 7
    expect(stepped.microStepIndex).toBe(0) // ready for next instruction
})


});