/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';

interface BitVisualizerProps {
  label: string;
  value: string;
  onChange?: (newValue: string) => void;
  accentColor?: 'blue' | 'emerald' | 'violet';
  colorLabel?: string;
  isInteractive?: boolean;
}

export default function BitVisualizer({
  label,
  value,
  onChange,
  accentColor = 'blue',
  colorLabel,
  isInteractive = true,
}: BitVisualizerProps) {
  const bits = value.split('');

  const handleBitClick = (index: number) => {
    if (!isInteractive || !onChange) return;
    const newBits = [...bits];
    newBits[index] = newBits[index] === '0' ? '1' : '0';
    onChange(newBits.join(''));
  };

  const getColorClasses = (isActive: boolean) => {
    if (!isActive) {
      return 'bg-[#181818] text-zinc-600 border border-white/5 hover:border-white/20 hover:text-zinc-300';
    }

    switch (accentColor) {
      case 'emerald':
        return 'bg-[#00ff41]/20 text-[#00ff41] border border-[#00ff41] shadow-[0_0_15px_rgba(0,255,65,0.4)]';
      case 'violet':
        return 'bg-violet-500/20 text-violet-400 border border-violet-500 shadow-[0_0_15px_rgba(139,92,246,0.4)]';
      case 'blue':
      default:
        return 'bg-blue-500/20 text-blue-400 border border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.4)]';
    }
  };

  const getWeightText = (pow: number) => {
    return Math.pow(2, pow);
  };

  return (
    <div className="w-full bg-[#111] border border-white/5 rounded-2xl p-4 sm:p-5 transition-all duration-200 hover:border-white/10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#e0e0e0]/90 flex items-center gap-2">
            <span>{label}</span>
            {colorLabel && (
              <span className={`h-1.5 w-1.5 rounded-full ${
                accentColor === 'blue' ? 'bg-blue-400 shadow-[0_0_8px_#3b82f6]' : accentColor === 'emerald' ? 'bg-[#00ff41] shadow-[0_0_8px_#00ff41]' : 'bg-violet-400 shadow-[0_0_8px_#8b5cf6]'
              }`} />
            )}
          </span>
          <p className="text-[10px] font-mono text-zinc-500 mt-1 uppercase tracking-wider">
            {isInteractive 
              ? 'Mòdul interactiu — Fes clic per commutar' 
              : 'Indicadors de bits del sumador'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono tracking-wider text-zinc-500 uppercase">Val Decimal:</span>
          <span className="text-sm font-mono font-bold text-[#e0e0e0] bg-[#161616] px-2.5 py-0.5 rounded border border-white/5">
            {parseInt(value, 2) || 0}
          </span>
        </div>
      </div>

      {/* Grid of interactive bits */}
      <div className="grid grid-cols-4 sm:grid-cols-8 md:grid-cols-8 lg:grid-cols-16 gap-2.5 justify-center">
        {bits.map((bit, idx) => {
          const bitIndexFromRight = bits.length - 1 - idx;
          const isActive = bit === '1';

          return (
            <div key={idx} className="flex flex-col items-center gap-2 group">
              {/* Bit Weight Label */}
              <span className="text-[9px] font-mono text-zinc-500 group-hover:text-zinc-300 transition-colors text-center">
                2<sup>{bitIndexFromRight}</sup>
                <span className="block text-[8px] opacity-40">({getWeightText(bitIndexFromRight)})</span>
              </span>

              {/* Bit Sphere Button */}
              <motion.button
                id={`bit-${label.toLowerCase().replace(/\s+/g, '-')}-${bitIndexFromRight}`}
                whileTap={{ scale: isInteractive ? 0.95 : 1 }}
                onClick={() => handleBitClick(idx)}
                disabled={!isInteractive}
                className={`
                  w-10 h-10 rounded-xl font-mono text-base font-bold flex items-center justify-center transition-all duration-150
                  ${isInteractive ? 'active:scale-95 cursor-pointer' : 'cursor-default'}
                  ${getColorClasses(isActive)}
                `}
                title={`Bit posició ${bitIndexFromRight} (ús de pes ${getWeightText(bitIndexFromRight)}). Valor actual: ${bit}`}
              >
                {bit}
              </motion.button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
