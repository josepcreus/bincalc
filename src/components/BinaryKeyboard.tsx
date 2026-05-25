/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { RotateCcw, Delete, Shuffle, RefreshCw, ArrowLeft, ArrowRight } from 'lucide-react';
import { InputChannel, BitLength } from '../types';

interface BinaryKeyboardProps {
  activeChannel: InputChannel;
  setActiveChannel: (channel: InputChannel) => void;
  valueA: string;
  valueB: string;
  onChangeA: (val: string) => void;
  onChangeB: (val: string) => void;
  bitLength: BitLength;
}

export default function BinaryKeyboard({
  activeChannel,
  setActiveChannel,
  valueA,
  valueB,
  onChangeA,
  onChangeB,
  bitLength,
}: BinaryKeyboardProps) {
  
  const currentValue = activeChannel === 'A' ? valueA : valueB;
  const onChange = activeChannel === 'A' ? onChangeA : onChangeB;

  // Introduir un bit (empenyent els anteriors cap a l'esquerra, estil entrada calculadora)
  const handlePressBit = (bit: '0' | '1') => {
    const updated = currentValue.slice(1) + bit;
    onChange(updated);
  };

  // Esborrar l'últim bit introduït (restablir un zero a l'esquerra)
  const handleBackspace = () => {
    const updated = '0' + currentValue.slice(0, -1);
    onChange(updated);
  };

  // Netejar tot a zero
  const handleClear = () => {
    onChange('0'.repeat(bitLength));
  };

  // Generar un valor aleatori
  const handleRandom = () => {
    const randomBits = Array.from({ length: bitLength }, () => (Math.random() > 0.5 ? '1' : '0')).join('');
    onChange(randomBits);
  };

  // Complement a 1 (invertir tots els bits)
  const handleInvert = () => {
    const inverted = currentValue
      .split('')
      .map((bit) => (bit === '0' ? '1' : '0'))
      .join('');
    onChange(inverted);
  };

  // Desplaçament a l'esquerra (Shift Left <<)
  const handleShiftLeft = () => {
    const shifted = currentValue.slice(1) + '0';
    onChange(shifted);
  };

  // Desplaçament a la dreta (Shift Right >>)
  const handleShiftRight = () => {
    const shifted = '0' + currentValue.slice(0, -1);
    onChange(shifted);
  };

  return (
    <div className="w-full bg-[#111] border border-white/5 rounded-2xl p-4 sm:p-5">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#e0e0e0]/90 flex items-center gap-2">
          <span>Teclat i Manipulador de Bits</span>
        </span>
        <div className="text-[10px] font-mono tracking-wider opacity-60 text-zinc-400 uppercase">
          Canal: <span className="font-bold text-[#00ff41]">{activeChannel === 'A' ? 'Suma A' : 'Suma B'}</span>
        </div>
      </div>

      {/* Target selector */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <button
          id="keyboard-target-a"
          onClick={() => setActiveChannel('A')}
          className={`
            py-2.5 px-3 rounded-xl text-xs font-mono uppercase tracking-wider transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer
            ${
              activeChannel === 'A'
                ? 'bg-blue-500/15 text-blue-400 border border-blue-500/45 shadow-[0_0_10px_rgba(59,130,246,0.15)]'
                : 'bg-[#181818] text-zinc-500 hover:text-zinc-300 border border-white/5'
            }
          `}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_6px_#3bbff6]" />
          <span>Sumand A</span>
        </button>

        <button
          id="keyboard-target-b"
          onClick={() => setActiveChannel('B')}
          className={`
            py-2.5 px-3 rounded-xl text-xs font-mono uppercase tracking-wider transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer
            ${
              activeChannel === 'B'
                ? 'bg-violet-500/15 text-violet-400 border border-violet-500/45 shadow-[0_0_10px_rgba(139,92,246,0.15)]'
                : 'bg-[#181818] text-zinc-500 hover:text-zinc-300 border border-white/5'
            }
          `}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-violet-500 shadow-[0_0_6px_#8b5cf6]" />
          <span>Sumand B</span>
        </button>
      </div>

      {/* Keyboard Grid */}
      <div className="grid grid-cols-3 gap-2">
        
        {/* Operators & Inverters */}
        <button
          id="keyboard-btn-cls"
          onClick={handleClear}
          className="h-12 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-semibold border border-red-500/20 rounded-xl text-[11px] font-mono uppercase tracking-wider transition-colors flex flex-col justify-center items-center gap-0.5 cursor-pointer"
          title="Neteja tot a zeros (Reset)"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Neteja</span>
        </button>

        <button
          id="keyboard-btn-inv"
          onClick={handleInvert}
          className="h-12 bg-[#181818] hover:bg-[#222] text-[#e0e0e0] border border-white/5 font-semibold rounded-xl text-[11px] font-mono uppercase tracking-wider transition-colors flex flex-col justify-center items-center gap-0.5 cursor-pointer"
          title="Complement a 1: inverteix tots els bits"
        >
          <RefreshCw className="w-4 h-4 text-zinc-400" />
          <span>Not</span>
        </button>

        <button
          id="keyboard-btn-rand"
          onClick={handleRandom}
          className="h-12 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 font-semibold rounded-xl text-[11px] font-mono uppercase tracking-wider transition-colors flex flex-col justify-center items-center gap-0.5 cursor-pointer"
          title="Genera valors binaris aleatoris"
        >
          <Shuffle className="w-4 h-4" />
          <span>Atzar</span>
        </button>

        {/* Binary Shift Operators */}
        <button
          id="keyboard-btn-shl"
          onClick={handleShiftLeft}
          className="h-12 bg-[#181818] hover:bg-[#222] text-[#e0e0e0] border border-white/5 font-semibold rounded-xl text-[11px] font-mono uppercase tracking-wider transition-colors flex flex-col justify-center items-center gap-0.5 cursor-pointer"
          title="Shift Left (multiplica per 2): Desplaça bits a l'esquerra"
        >
          <ArrowLeft className="w-4 h-4 text-zinc-400" />
          <span>SHL ({"<<"})</span>
        </button>

        <button
          id="keyboard-btn-shr"
          onClick={handleShiftRight}
          className="h-12 bg-[#181818] hover:bg-[#222] text-[#e0e0e0] border border-white/5 font-semibold rounded-xl text-[11px] font-mono uppercase tracking-wider transition-colors flex flex-col justify-center items-center gap-0.5 cursor-pointer"
          title="Shift Right (divisió entera per 2): Desplaça bits a la dreta"
        >
          <ArrowRight className="w-4 h-4 text-zinc-400" />
          <span>SHR ({">>"})</span>
        </button>

        <button
          id="keyboard-btn-backspace"
          onClick={handleBackspace}
          className="h-12 bg-[#181818] hover:bg-[#202020] text-zinc-300 border border-white/5 font-semibold rounded-xl text-[11px] font-mono uppercase tracking-wider transition-colors flex flex-col justify-center items-center gap-0.5 cursor-pointer"
          title="Esborra l'últim bit de la dreta"
        >
          <Delete className="w-4 h-4 text-zinc-400" />
          <span>Esborra 1</span>
        </button>

        {/* Primary Binary Entry Keys (Stretched across columns) */}
        <button
          id="keyboard-btn-0"
          onClick={() => handlePressBit('0')}
          className="col-span-1 h-14 bg-[#1e1e1e] hover:bg-[#262626] active:scale-95 text-white font-mono text-xl font-extrabold rounded-xl transition-all border border-white/10 flex items-center justify-center cursor-pointer"
        >
          0
        </button>

        <button
          id="keyboard-btn-1"
          onClick={() => handlePressBit('1')}
          className="col-span-2 h-14 bg-[#00ff41]/20 hover:bg-[#00ff41]/30 active:scale-95 text-[#00ff41] font-mono text-xl font-extrabold rounded-xl transition-all border border-[#00ff41]/40 shadow-[0_0_12px_rgba(0,255,65,0.2)] flex items-center justify-center cursor-pointer"
        >
          1
        </button>

      </div>
    </div>
  );
}
