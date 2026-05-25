/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Play, Pause, ChevronLeft, ChevronRight, RotateCcw, HelpCircle } from 'lucide-react';
import { CalculationResult, AdditionStep } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface BinaryAdditionStepperProps {
  calc: CalculationResult;
  bitLength: number;
}

export default function BinaryAdditionStepper({ calc, bitLength }: BinaryAdditionStepperProps) {
  // Els passos generats a utils.ts estan ordenats de dreta (index 0) a esquerra (index bitLength - 1).
  // Per tant, el primer pilar a sumar és l'índex 0 (el de més a la dreta).
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Reiniciar quan canvien les entrades
  useEffect(() => {
    setActiveStepIndex(0);
  }, [calc.binaryA, calc.binaryB, bitLength]);

  // Autoplay loop
  useEffect(() => {
    let timer: any = null;
    if (isPlaying) {
      timer = setInterval(() => {
        setActiveStepIndex((prev) => {
          if (prev >= bitLength - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 2000); // 2 segons per pas
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPlaying, bitLength]);

  const handleNext = () => {
    if (activeStepIndex < bitLength - 1) {
      setActiveStepIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (activeStepIndex > 0) {
      setActiveStepIndex((prev) => prev - 1);
    }
  };

  const handleReset = () => {
    setActiveStepIndex(0);
    setIsPlaying(false);
  };

  // Convertim l'índex actiu del stepper en l'índex real de la cadena (d'esquerra a dreta)
  const activeStep: AdditionStep = calc.steps[activeStepIndex] || {
    columnIndex: 0,
    bitA: 0,
    bitB: 0,
    carryIn: 0,
    sum: 0,
    carryOut: 0,
    explanation: 'No hi ha dades disponibles.'
  };

  return (
    <div className="w-full bg-[#111] border border-white/5 rounded-2xl p-4 sm:p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4 mb-5">
        <div>
          <h3 className="text-sm font-mono uppercase tracking-[0.2em] text-[#e0e0e0] flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-zinc-505" />
            <span>Simulador de Suma Bit a Bit</span>
          </h3>
          <p className="text-[10px] font-mono text-zinc-500 mt-1 uppercase tracking-wider">
            Anàlisi seqüencial del camí de dades columna per columna.
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-1.5 bg-[#181818] p-1.5 rounded-xl border border-white/5">
          <button
            id="stepper-reset"
            onClick={handleReset}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-[#222] transition-colors cursor-pointer"
            title="Torna al principi"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            id="stepper-prev"
            onClick={handlePrev}
            disabled={activeStepIndex === 0}
            className="p-1.5 text-zinc-400 hover:text-white hover:bg-[#222] rounded-lg disabled:opacity-25 disabled:hover:bg-transparent transition-all cursor-pointer"
            title="Pas anterior"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          <button
            id="stepper-play"
            onClick={() => setIsPlaying(!isPlaying)}
            className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-mono font-medium tracking-wider uppercase transition-colors cursor-pointer ${
              isPlaying 
                ? 'bg-[#00ff41]/20 border border-[#00ff41]/45 text-[#00ff41]' 
                : 'bg-zinc-800 hover:bg-zinc-750 border border-white/5 text-zinc-200'
            }`}
            title={isPlaying ? 'Pausa la simulació' : 'Reprodueix automàticament'}
          >
            {isPlaying ? (
              <>
                <Pause className="w-3 h-3 fill-current" />
                <span>Pausa</span>
              </>
            ) : (
              <>
                <Play className="w-3 h-3 fill-current" />
                <span>Simula</span>
              </>
            )}
          </button>

          <button
            id="stepper-next"
            onClick={handleNext}
            disabled={activeStepIndex === bitLength - 1}
            className="p-1.5 text-zinc-400 hover:text-white hover:bg-[#222] rounded-lg disabled:opacity-25 disabled:hover:bg-transparent transition-all cursor-pointer"
            title="Pas següent"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Visual addition grid (paper sum style) */}
      <div className="flex flex-col items-center justify-center py-6 bg-[#060606] border border-white/5 rounded-xl mb-4 overflow-x-auto">
        <div className="min-w-max px-6">
          <div className="font-mono text-xl select-none flex flex-col items-end relative">
            
            {/* 1. Carries Line */}
            <div className="flex items-center text-xs h-6 text-amber-500 font-bold tracking-widest mr-2">
              <span className="text-[9px] font-mono tracking-wider text-zinc-500 mr-4 font-normal select-none">PORTATS:</span>
              {Array.from({ length: bitLength }).map((_, i) => {
                const bitPos = bitLength - 1 - i;
                const stepPrev = calc.steps.find((s) => s.columnIndex === bitPos - 1);
                const carryInVal = stepPrev ? stepPrev.carryOut : 0;
                
                const isCurrent = activeStepIndex === bitPos;
                const isPassed = activeStepIndex > bitPos;

                return (
                  <span
                    key={i}
                    className={`w-7 text-center transition-all duration-300 ${
                      isCurrent 
                        ? 'text-amber-400 scale-125 bg-amber-500/10 rounded border border-amber-500/30' 
                        : isPassed 
                        ? 'text-zinc-500 font-medium' 
                        : 'text-zinc-800 opacity-20'
                    }`}
                  >
                    {carryInVal}
                  </span>
                );
              })}
            </div>

            {/* 2. Number A Line */}
            <div className="flex items-center h-8 tracking-widest mr-2 mt-1">
              <span className="text-[9px] font-mono tracking-wider text-zinc-500 mr-4 font-normal select-none">SUMANDA:</span>
              {calc.binaryA.split('').map((char, i) => {
                const bitPos = bitLength - 1 - i;
                const isCurrent = activeStepIndex === bitPos;
                return (
                  <span
                    key={i}
                    className={`w-7 text-center rounded-md py-0.5 transition-all duration-300 ${
                      isCurrent 
                        ? 'bg-blue-500/15 text-blue-400 font-extrabold ring-1 ring-blue-500/35' 
                        : 'text-zinc-300'
                    }`}
                  >
                    {char}
                  </span>
                );
              })}
            </div>

            {/* 3. Number B Line */}
            <div className="flex items-center h-8 tracking-widest mr-2 relative">
              <span className="absolute left-10 text-zinc-500 font-bold text-lg select-none">+</span>
              <span className="text-[9px] font-mono tracking-wider text-zinc-500 mr-4 font-normal select-none">SUMANDB:</span>
              {calc.binaryB.split('').map((char, i) => {
                const bitPos = bitLength - 1 - i;
                const isCurrent = activeStepIndex === bitPos;
                return (
                  <span
                    key={i}
                    className={`w-7 text-center rounded-md py-0.5 transition-all duration-300 ${
                      isCurrent 
                        ? 'bg-violet-500/15 text-violet-400 font-extrabold ring-1 ring-violet-500/35' 
                        : 'text-zinc-300'
                    }`}
                  >
                    {char}
                  </span>
                );
              })}
            </div>

            {/* Separator line */}
            <div className="h-[1px] bg-white/10 w-full my-1.5 rounded" />

            {/* 4. Result Line */}
            <div className="flex items-center h-8 text-[#e0e0e0] tracking-widest mr-2 font-bold">
              <span className="text-[9px] font-mono tracking-wider text-zinc-500 mr-4 font-normal select-none">RESULTAT:</span>
              {calc.sumBinary.split('').map((char, i) => {
                const bitPos = bitLength - 1 - i;
                const isCurrent = activeStepIndex === bitPos;
                const isPassed = activeStepIndex >= bitPos;

                return (
                  <span
                    key={i}
                    className={`w-7 text-center rounded-md py-0.5 transition-all duration-300 ${
                      isCurrent 
                        ? 'bg-[#00ff41]/20 text-[#00ff41] font-extrabold ring-1 ring-[#00ff41]/40 scale-110 shadow-[0_0_12px_rgba(0,255,65,0.25)]' 
                        : isPassed 
                        ? 'text-emerald-400 font-semibold' 
                        : 'text-zinc-800 font-light'
                    }`}
                  >
                    {char}
                  </span>
                );
              })}
            </div>

            {/* Dynamic bit highlighting cursor underneath columns */}
            <div className="flex items-center h-2 mr-2 w-full mt-1 relative">
              <div className="absolute right-0 flex pointer-events-none">
                {Array.from({ length: bitLength }).map((_, i) => {
                  const bitPos = bitLength - 1 - i;
                  const isCurrent = activeStepIndex === bitPos;

                  return (
                    <div
                      key={i}
                      className={`w-7 flex justify-center transition-all duration-300 ${isCurrent ? 'opacity-100' : 'opacity-0'}`}
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-[#00ff41] shadow-[0_0_8px_#00ff41] animate-pulse" />
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Progress & Current Step Explanation */}
      <div className="bg-[#161616] border border-white/5 rounded-xl p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[9px] font-mono font-bold tracking-wider uppercase text-zinc-500">
            PAS {activeStepIndex + 1} DE {bitLength} // POSICIÓ: b{activeStep.columnIndex}
          </span>
          {activeStep.carryIn === 1 && (
            <span className="text-[9px] bg-amber-500/15 border border-amber-500/30 text-amber-400 font-mono px-2 py-0.5 rounded-md">
              + PORTAT REBUT
            </span>
          )}
        </div>

        <div className="min-h-[70px]">
          <AnimatePresence mode="wait">
            <motion.p
              key={activeStepIndex}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              className="text-xs font-mono text-zinc-350 leading-relaxed"
            >
              {activeStep.explanation}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Step pills visualization */}
        <div className="flex items-center gap-1.5 mt-4 pt-4 border-t border-white/5 overflow-x-auto py-1">
          {Array.from({ length: bitLength }).map((_, i) => {
            const bitPos = bitLength - 1 - i;
            const isCurrent = activeStepIndex === bitPos;
            const isCompleted = activeStepIndex > bitPos;

            return (
              <button
                key={i}
                onClick={() => {
                  setActiveStepIndex(bitPos);
                  setIsPlaying(false);
                }}
                className={`
                  h-6 text-[10px] font-mono font-medium rounded-md px-2.5 transition-all flex items-center gap-1 shrink-0 cursor-pointer
                  ${
                    isCurrent
                      ? 'bg-[#00ff41]/20 text-[#00ff41] border border-[#00ff41]/35 shadow-[0_0_8px_rgba(0,255,65,0.15)] font-bold'
                      : isCompleted
                      ? 'bg-emerald-500/5 border border-emerald-500/15 text-emerald-400 hover:bg-emerald-500/10'
                      : 'bg-[#1e1e1e] text-zinc-500 border border-white/5 hover:bg-[#202020] hover:text-zinc-300'
                  }
                `}
                title={`Vés al pas del bit ${bitPos}`}
              >
                <span>b{bitPos}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
