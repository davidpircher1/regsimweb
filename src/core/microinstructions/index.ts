import type { SimulatorState } from "../types";

import { accToMbr, mbrToAcc, pcToMar, mbrToIr, irAddToMbr, mbrAddToMar, mbrAddToPc, marToMbr, srToAcc} from './dataMovement';
import { readInstructionMem, readDataMem, writeDataMem } from './memory';
import { incrementPc, halt} from './control';
import { decrementAcc, incrementAcc, mAdd, mDiv, mMul, mSub } from "./arithmetic";
import { clearSR, compare, setC, setN, setV, setZ, testAcc, testCF, testnAcc, testnCF } from "./flags";
import { leftShiftAcc, leftShiftAccVbit, mAnd, mOr, mXor, notAcc, rightShiftAcc, rightShiftAccVbit } from "./logic";

export const microOps: Record<string, (state: SimulatorState) => SimulatorState> = {
    // nop, microinstruction which does nothing
    'NOP': (state) => state,
    // data movement
    'PC=>MAR': pcToMar,
    'ACC=>MBR': accToMbr,
    'MBR=>ACC': mbrToAcc,
    'MBR=>IR': mbrToIr,
    'IRadd.=>MBR': irAddToMbr,
    'MBRadd.=>MAR': mbrAddToMar,
    'MBRadd.=>PC': mbrAddToPc,
    'MAR=>MBR': marToMbr,
    'SR=>ACC': srToAcc,
    // memory 
    'READ MEM': readInstructionMem,
    'READ DATA': readDataMem,
    'WRITE MEM': writeDataMem,
    // controls
    'INCREMENT PC': incrementPc,
    'HALT': halt,
    // arithmetic
    'mADD': mAdd,
    'mSUB': mSub,
    'mDIV': mDiv,
    'mMUL': mMul,
    'incrementACC': incrementAcc,
    'decrementACC': decrementAcc,
    // flags 
    'testACC': testAcc,
    'testnACC': testnAcc,
    'compare': compare,
    'testCF': testCF,
    'testnCF': testnCF,
    // logic 
    'notACC': notAcc,
    'leftShiftACC': leftShiftAcc,
    'rightShiftACC': rightShiftAcc,
    'mAnd': mAnd,
    'mOr': mOr,
    'mXor': mXor,
    'leftShiftACCVF': leftShiftAccVbit,
    'rightShiftACCVF': rightShiftAccVbit,
    'clearSR': clearSR,
    'SEC': setC,
    'SEZ': setZ,
    'SEN': setN,
    'SEV': setV,
};
