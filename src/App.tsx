/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect } from 'react';
import { 
  Copy, 
  Check, 
  AlertTriangle, 
  Binary,
  Info,
  ExternalLink
} from 'lucide-react';
import { BitLength, InputChannel } from './types';
import { computeBinaryAddition, binaryToSignedDecimal } from './utils';
import BitVisualizer from './components/BitVisualizer';
import BinaryKeyboard from './components/BinaryKeyboard';
import BinaryAdditionStepper from './components/BinaryAdditionStepper';

export default function App() {
  const [bitLength, setBitLength] = useState<BitLength>(8);
  const [binaryA, setBinaryA] = useState<string>('00001011'); // 11 en decimal
  const [binaryB, setBinaryB] = useState<string>('00010110'); // 22 en decimal
  const [activeChannel, setActiveChannel] = useState<InputChannel>('A');
  const [copied, setCopied] = useState<boolean>(false);
  const [systemTime, setSystemTime] = useState<string>('17:55:20');

  // Real-time protocol clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setSystemTime(now.toLocaleTimeString('en-US', { hour12: false }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Calcula tots els valors i passos quan canvien les entrades
  const calc = useMemo(() => {
    return computeBinaryAddition(binaryA, binaryB, bitLength);
  }, [binaryA, binaryB, bitLength]);

  // Gestor del canvi de mida del bit (8 o 16 línies)
  const handleBitLengthChange = (newLen: BitLength) => {
    if (newLen === bitLength) return;

    if (newLen === 16) {
      // Ajustem a 16 bits afegint zeros a l'esquerra
      setBinaryA(binaryA.padStart(16, '0'));
      setBinaryB(binaryB.padStart(16, '0'));
    } else {
      // Retallem a 8 bits agafant la secció de la dreta
      setBinaryA(binaryA.slice(-8).padStart(8, '0'));
      setBinaryB(binaryB.slice(-8).padStart(8, '0'));
    }
    setBitLength(newLen);
  };

  const handleCopyResult = () => {
    navigator.clipboard.writeText(calc.sumBinary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Complement a 2 signat del resultat
  const signedSum = useMemo(() => {
    return binaryToSignedDecimal(calc.sumBinary);
  }, [calc.sumBinary]);

  // Representació hexadecimal
  const hexSum = useMemo(() => {
    const val = parseInt(calc.sumBinary, 2) || 0;
    return '0x' + val.toString(16).toUpperCase();
  }, [calc.sumBinary]);

  return (
    <div className="min-h-screen bg-[#050505] text-[#e0e0e0] font-mono select-none antialiased selection:bg-[#00ff41]/20 selection:text-[#00ff41]">
      
      {/* Upper subtle protocol neon accent line */}
      <div className="h-[2px] w-full bg-[#00ff41] shadow-[0_0_12px_#00ff41]" />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-white/10 pb-6 mb-8 gap-4">
          <div>
            <h1 className="text-[10px] tracking-[0.4em] uppercase opacity-50 mb-2">
              System Protocol // 0x{bitLength.toString(16).toUpperCase()} // Decimal Equivalent Processor
            </h1>
            <h2 className="text-3xl sm:text-4xl font-light tracking-tighter text-white">Calculadora Binària</h2>
          </div>
          <div className="text-right flex flex-row md:flex-col justify-between w-full md:w-auto gap-4 border-t md:border-t-0 border-white/5 pt-3 md:pt-0">
            <div className="text-[10px] tracking-[0.3em] uppercase text-[#00ff41] font-bold flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#00ff41] shadow-[0_0_8px_#00ff41] animate-pulse" />
              <span>Status: Operational</span>
            </div>
            <div className="text-[10px] opacity-40 uppercase tracking-[0.2em]">
              Mode: {bitLength}-Bit Sum
            </div>
          </div>
        </header>

        {/* Configurations selector and Subheader Callout block side-by-side */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-8 items-center">
          
          <div className="md:col-span-4 flex items-center gap-2 bg-[#111] border border-white/5 p-1.5 rounded-xl self-start w-full">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-500 px-2 opacity-80">BITS:</span>
            <div className="flex items-center gap-1 flex-1">
              <button
                id="conf-bit-8"
                onClick={() => handleBitLengthChange(8)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all uppercase cursor-pointer ${
                  bitLength === 8
                    ? 'bg-[#00ff41]/15 text-[#00ff41] border border-[#00ff41]/35 shadow-[0_0_8px_rgba(0,255,65,0.15)]'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                8 bits (Octet)
              </button>
              <button
                id="conf-bit-16"
                onClick={() => handleBitLengthChange(16)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all uppercase cursor-pointer ${
                  bitLength === 16
                    ? 'bg-[#00ff41]/15 text-[#00ff41] border border-[#00ff41]/35 shadow-[0_0_8px_rgba(0,255,65,0.15)]'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                16 bits (Word)
              </button>
            </div>
          </div>

          <div className="md:col-span-8 bg-[#111] border border-white/5 rounded-xl p-3 flex items-start gap-3">
            <Info className="w-4 h-4 text-[#00ff41] shrink-0 mt-0.5" />
            <div className="text-[11px] text-zinc-400 uppercase tracking-wide leading-relaxed">
              Mòdul de suma de Base 2. Pots introduir valors prement els bits directament o mitjançant el teclat virtual inferior per desplaçar o complementar.
            </div>
          </div>

        </div>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT PANEL: Inputs and Handlers (Col Span: 7) */}
          <section className="col-span-1 lg:col-span-7 flex flex-col gap-6">
            
            {/* Input A Card */}
            <div className="relative group">
              <div className={`absolute -left-[1px] top-6 bottom-6 w-[2px] rounded-r-lg transition-all ${
                activeChannel === 'A' ? 'bg-blue-500 shadow-[0_0_8px_#3b82f6] scale-y-100' : 'bg-transparent scale-y-50'
              }`} />
              <div 
                className="cursor-pointer" 
                onClick={() => setActiveChannel('A')}
              >
                <BitVisualizer
                  label="Entrada Binària A // Sumand"
                  value={binaryA}
                  onChange={setBinaryA}
                  accentColor="blue"
                  colorLabel="blue"
                  isInteractive={true}
                />
              </div>
            </div>

            {/* In-between mathematical operator design */}
            <div className="flex items-center justify-center -my-3">
              <div className="h-[1px] bg-white/10 flex-1" />
              <div className="w-10 h-10 rounded-full border border-white/10 bg-[#050505] flex items-center justify-center font-thin text-2xl text-zinc-500 select-none shadow-[0_0_10px_rgba(255,255,255,0.03)] p-0.5">
                +
              </div>
              <div className="h-[1px] bg-white/10 flex-1" />
            </div>

            {/* Input B Card */}
            <div className="relative group">
              <div className={`absolute -left-[1px] top-6 bottom-6 w-[2px] rounded-r-lg transition-all ${
                activeChannel === 'B' ? 'bg-violet-500 shadow-[0_0_8px_#8b5cf6] scale-y-100' : 'bg-transparent scale-y-50'
              }`} />
              <div 
                className="cursor-pointer" 
                onClick={() => setActiveChannel('B')}
              >
                <BitVisualizer
                  label="Entrada Binària B // Sumand"
                  value={binaryB}
                  onChange={setBinaryB}
                  accentColor="violet"
                  colorLabel="violet"
                  isInteractive={true}
                />
              </div>
            </div>

            {/* On Screen Binary Keyboard */}
            <BinaryKeyboard
              activeChannel={activeChannel}
              setActiveChannel={setActiveChannel}
              valueA={binaryA}
              valueB={binaryB}
              onChangeA={setBinaryA}
              onChangeB={setBinaryB}
              bitLength={bitLength}
            />
          </section>

          {/* RIGHT PANEL: Calculations & Explanations (Col Span: 5) */}
          <section className="col-span-1 lg:col-span-5 flex flex-col gap-6">
            
            {/* Sum Output Display Card */}
            <div className="bg-[#111] border border-white/5 rounded-2xl p-5 sm:p-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#00ff41]/5 rounded-full blur-3xl pointer-events-none" />
              
              <div className="flex items-center justify-between gap-2 border-b border-white/5 pb-4 mb-4">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-[#00ff41]">
                    RESULTAT DE LA OPERACIÓ
                  </span>
                  <h2 className="text-[9px] font-mono tracking-wider text-zinc-500 mt-1 uppercase">Processat en temps real</h2>
                </div>
                <button
                  id="btn-copy-result"
                  onClick={handleCopyResult}
                  className="p-1.5 bg-[#181818] border border-white/5 hover:border-white/15 hover:text-white rounded-lg transition-all cursor-pointer"
                  title="Copia el codi binari"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#00ff41]" /> : <Copy className="w-3.5 h-3.5 text-zinc-400" />}
                </button>
              </div>

              {/* Massive Glowing Binary Display aligning with design instructions */}
              <div className="relative xl:py-4 flex flex-col items-center justify-center py-2 border-y border-white/5 my-3">
                <label className="text-[9px] uppercase font-mono tracking-[0.3em] text-[#00ff41]/50 mb-3 select-none">RESULTAT FINAL</label>
                <div className="text-4xl sm:text-5xl lg:text-5xl xl:text-6xl tracking-[0.1em] font-extralight text-[#00ff41] drop-shadow-[0_0_15px_rgba(0,255,65,0.35)] font-mono break-all text-center select-all">
                  {calc.sumBinary}
                </div>
              </div>

              {/* Numerical Equivalents Grid */}
              <div className="grid grid-cols-3 gap-2.5 mt-4 text-center">
                <div className="bg-[#161616] border border-white/5 p-2 rounded-xl">
                  <span className="block text-[8px] tracking-wider text-zinc-500 uppercase">DEC Unsigned</span>
                  <span className="text-base font-mono font-bold text-white mt-1 block">
                    {calc.sumDecimal}
                  </span>
                </div>
                <div className="bg-[#161616] border border-white/5 p-2 rounded-xl">
                  <span className="block text-[8px] tracking-wider text-zinc-500 uppercase">DEC Signed</span>
                  <span className="text-base font-mono font-bold text-white mt-1 block">
                    {signedSum}
                  </span>
                </div>
                <div className="bg-[#161616] border border-white/5 p-2 rounded-xl">
                  <span className="block text-[8px] tracking-wider text-zinc-500 uppercase">HEX</span>
                  <span className="text-base font-mono font-bold text-white mt-1 block">
                    {hexSum}
                  </span>
                </div>
              </div>

              {/* Overflow warning */}
              {calc.overflow && (
                <div className="mt-4 bg-[#ffc107]/5 border border-[#ffc107]/25 text-[#ffc107] rounded-xl p-3 flex items-start gap-2.5 text-xs font-mono">
                  <AlertTriangle className="w-4 h-4 text-[#ffc107] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold uppercase tracking-wider block text-[10px]">S'ha detectat desbordament!</span>
                    La suma real ({calc.valA} + {calc.valB} = {calc.sumDecimal}) excedeix el límit de {bitLength} bits ({Math.pow(2, bitLength) - 1}). Els bits sobrants de l'esquerra han estat truncats de la memòria local.
                  </div>
                </div>
              )}
            </div>

            {/* Read-Only Result bit spheres */}
            <BitVisualizer
              label="Indicadors del Resultat"
              value={calc.sumBinary}
              accentColor="emerald"
              isInteractive={false}
            />

            {/* Interactive Column addition Step block */}
            <BinaryAdditionStepper
              calc={calc}
              bitLength={bitLength}
            />

          </section>

        </div>

        {/* Footer info explaining standard binary gates */}
        <footer className="mt-16 flex flex-col md:flex-row justify-between items-center text-[10px] tracking-wider text-zinc-500 uppercase border-t border-white/10 pt-6 gap-4">
          <div>Hardware Accelerated Logic // v1.0.42</div>
          <div className="font-mono text-[9px] lowercase normal-case tracking-normal">
            S = A ⊕ B ⊕ Cin • Cout = (A · B) + (Cin · (A ⊕ B))
          </div>
          <div>Local Time: {systemTime}</div>
        </footer>

      </div>
    </div>
  );
}
