/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BitLength, CalculationResult, AdditionStep } from './types';

/**
 * Converteix una cadena binària a un enter decimal no-signat.
 */
export function binaryToDecimal(bin: string): number {
  if (!bin) return 0;
  return parseInt(bin, 2) || 0;
}

/**
 * Converteix un número decimal a una cadena binària amb el farcit ("padding") corresponent.
 */
export function decimalToBinary(val: number, bits: BitLength): string {
  // Limitem el valor segons el nombre màxim de bits per evitar errors
  const maxVal = Math.pow(2, bits) - 1;
  const safeVal = Math.max(0, Math.min(val, maxVal));
  return safeVal.toString(2).padStart(bits, '0');
}

/**
 * Filtra i neteja una cadena perquè contingui exclusivament zeros i uns, limitat a un màxim de bits.
 */
export function sanitizeBinary(input: string, maxBits: BitLength): string {
  const binaryOnly = input.replace(/[^01]/g, '');
  return binaryOnly.slice(0, maxBits);
}

/**
 * Calcula el Valor en Complement a 2 per a valors binaris de 8 o 16 línies (signat).
 */
export function binaryToSignedDecimal(bin: string): number {
  if (!bin) return 0;
  const bits = bin.length;
  const unsigned = parseInt(bin, 2) || 0;
  const msb = 1 << (bits - 1);
  if (unsigned & msb) {
    return unsigned - (1 << bits);
  }
  return unsigned;
}

/**
 * Genera tota la seqüència de càlcul de la suma bit a bit amb portats ("carries").
 */
export function computeBinaryAddition(
  binA: string,
  binB: string,
  bits: BitLength
): CalculationResult {
  // Pad files properly
  const paddedA = binA.padStart(bits, '0');
  const paddedB = binB.padStart(bits, '0');

  const valA = binaryToDecimal(paddedA);
  const valB = binaryToDecimal(paddedB);

  const steps: AdditionStep[] = [];
  let currentCarry = 0;
  const resultBits: number[] = [];

  // Recorrem de dreta (menys significatiu, LSB) a esquerra (més significatiu, MSB)
  for (let i = bits - 1; i >= 0; i--) {
    const bitA = parseInt(paddedA[i], 10) || 0;
    const bitB = parseInt(paddedB[i], 10) || 0;

    const carryIn = currentCarry;
    const sumTotal = bitA + bitB + carryIn;

    const sumBit = sumTotal % 2;
    currentCarry = sumTotal >= 2 ? 1 : 0;

    resultBits.unshift(sumBit);

    // Índex de base 0 des de la dreta per a la visualització humana (ex: bit 0, bit 1, ...)
    const colIndex = bits - 1 - i;

    // Generació d'explicacions en català clares i precises
    let explanation = '';
    if (bitA === 0 && bitB === 0 && carryIn === 0) {
      explanation = `Columna ${colIndex}: Sumem 0 + 0 sense cap portat anterior. El resultat és 0 i no hi ha portat.`;
    } else {
      const parts = [];
      if (bitA) parts.push(`bit de A (${bitA})`);
      if (bitB) parts.push(`bit de B (${bitB})`);
      if (carryIn) parts.push(`el portat anterior (${carryIn})`);

      const formulaStr = `${bitA} + ${bitB}${carryIn ? ` + ${carryIn} (portat)` : ''}`;
      explanation = `Columna ${colIndex}: Sumem els valors d'aquesta posició (${formulaStr}). La suma dóna un total de ${sumTotal} en decimal. `;

      if (sumTotal === 1) {
        explanation += `Això dóna un bit de suma de 1, i no s'arrossega cap portat (0) per a la següent columna.`;
      } else if (sumTotal === 2) {
        explanation += `Com que dóna 2 (10 en binari), el bit de suma es manté en 0 i 'ens n'emportem 1' (portat = 1) cap a la següent columna.`;
      } else if (sumTotal === 3) {
        explanation += `Genera un total de 3 (11 en binari), per tant el bit de suma és 1 i també ens n'emportem 1 (portat = 1) cap a la següent columna.`;
      }
    }

    steps.push({
      columnIndex: colIndex,
      bitA,
      bitB,
      carryIn,
      sum: sumBit,
      carryOut: currentCarry,
      explanation,
    });
  }

  // El resultat de la suma binària
  const rawSumDecimal = valA + valB;
  const maxUnsigned = Math.pow(2, bits) - 1;
  const overflow = rawSumDecimal > maxUnsigned;

  // Mostrem la representació en binari truncada o sencera segons els bits.
  // Tot i que hi hagi desbordament, representem els darrers 'bits' del resultat.
  const sumBinary = (rawSumDecimal & maxUnsigned).toString(2).padStart(bits, '0');

  return {
    valA,
    valB,
    binaryA: paddedA,
    binaryB: paddedB,
    sumBinary,
    sumDecimal: rawSumDecimal,
    overflow,
    // revertim perquè la llista estigui ordenada des del bit més significatiu a menys significatiu,
    // o millor mantenim l'ordre d'execució (però per al stepper volem tenir-ho apuntant pas a pas per columna de dreta a esquerra)
    steps,
  };
}
