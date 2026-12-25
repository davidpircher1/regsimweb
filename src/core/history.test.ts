import { describe, it, expect } from 'vitest';
import { createTestState } from './testHelpers';
import { encode} from './decoder';
import { instructionStepForward, stepBack, stepForward, instructionStepBack, HISTORY_LENGTH, type Simulator } from './history';

describe('historyTest', () => {
    console.log('HL', HISTORY_LENGTH)
    const state = createTestState();
    // opcode=0, addressing=0, operand=5
    state.instructionMemory[0] = { value: encode({ opcode: 0, addressing: 1, operand: 5 }), breakpoint: false };
    state.instructionMemory[1] = { value: encode({ opcode: 0, addressing: 1, operand: 5 }), breakpoint: false };
    state.dataMemory[5] = { value: 7, breakpoint: false};
    const sim: Simulator = { current: state, history: []} // testing simulator with history


    it('Forward and backward test', () => {

        let testState = stepForward(sim)
        testState = stepBack(testState)
        expect(testState).toEqual(sim); 
    })

    it('Backward empty history test', () => {
        let testState = stepBack(sim)
        expect(testState).toEqual(sim); 
    })

    it('3x Forward test', () => {
        let testState = sim

        for(let i = 0; i < 3; i++) {
            testState = stepForward(testState)
        }

        expect(testState.history.length).toEqual(3);
        expect(testState.current.microStepIndex).toEqual(3);
        expect(testState.history[0]).toEqual(sim.current);
    })

    it('Instruction Forward test', () => {
        let testState = instructionStepForward(sim)

        expect(testState.current.acc).toEqual(7);
        expect(testState.current.pc).toEqual(1);
        expect(testState.current.microStepIndex).toEqual(0);
        expect(testState.history.length).toEqual(9);
    })

    it('Instruction Backward in the middle of instruction test', () => {
        let testState = instructionStepForward(sim)
        testState = instructionStepForward(testState)

        for(let i = 0; i < 3; i++) {
            testState = stepForward(testState)
        }

        testState = instructionStepBack(testState)

        expect(testState.current.acc).toEqual(14);
        expect(testState.current.pc).toEqual(2);
        expect(testState.current.microStepIndex).toEqual(0);
    })

    it('Instruction Backward instruction test', () => {
        let testState = instructionStepForward(sim)
        testState = instructionStepForward(testState)

        testState = instructionStepBack(testState)

        expect(testState.current.acc).toEqual(7);
        expect(testState.current.pc).toEqual(1);
        expect(testState.current.microStepIndex).toEqual(0);

        testState = instructionStepBack(testState)
        expect(testState.current).toEqual(sim.current)
        expect(testState.history).toEqual([])

    })

    it('History size test', () => {
        // copy of memory with JMP 0 on address 2, so the program loops forever
        const instructionMemory = [...sim.current.instructionMemory]
        instructionMemory[2] = { value: encode({ opcode: 12, addressing: 0, operand: 0 }), breakpoint: false }

        let testState: Simulator = {
            current: { ...sim.current, instructionMemory },
            history: []
        }

        // more steps than history can hold
        for (let i = 0; i < HISTORY_LENGTH + 5; i++) {
            testState = stepForward(testState)
        }

        expect(testState.history.length).toBe(HISTORY_LENGTH)
    })


    it('Instruction forward halted test', () => {
        sim.current.halted = true
        let testState = instructionStepForward(sim)
        testState = instructionStepForward(testState)

        expect(testState.current).toEqual(sim.current)
        expect(testState.history).toEqual([])

    })
})