/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type BitLength = 8 | 16;

export type InputChannel = 'A' | 'B';

export interface AdditionStep {
  columnIndex: number; // 0 is LSB (Rightmost)
  bitA: number;
  bitB: number;
  carryIn: number;
  sum: number;
  carryOut: number;
  explanation: string;
}

export interface CalculationResult {
  valA: number;
  valB: number;
  binaryA: string;
  binaryB: string;
  sumBinary: string;
  sumDecimal: number;
  overflow: boolean;
  steps: AdditionStep[];
}
