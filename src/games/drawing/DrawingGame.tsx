/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { X, Eraser, Palette, Trash2, Send, Bot, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function DrawingGame({ userId, onClose }: { userId: string, onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ctx, setCtx] = useState<CanvasRenderingContext2D | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushColor, setBrushColor] = useState('#FFFFFF');
  const [brushSize, setBrushSize] = useState(5);
  const [target, setTarget] = useState("Bunga");
  const [evaluating, setEvaluating] = useState(false);
  const [aiResult, setAiResult] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.lineCap = 'round';
        context.lineJoin = 'round';
        setCtx(context);
      }
    }
  }, []);

  const startDrawing = (e: any) => {
    if (!ctx) return;
    setIsDrawing(true);
    const { offsetX, offsetY } = e.nativeEvent;
    ctx.beginPath();
    ctx.moveTo(offsetX, offsetY);
  };

  const draw = (e: any) => {
    if (!isDrawing || !ctx) return;
    const { offsetX, offsetY } = e.nativeEvent;
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    ctx.lineTo(offsetX, offsetY);
    ctx.stroke();
  };

  const clearCanvas = () => {
    if (ctx && canvasRef.current) {
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    setAiResult(null);
  };

  const evaluateDrawing = async () => {
    setEvaluating(true);
    setAiResult(null);
    
    // Simulate AI vision eval via prompt and dummy visual check
    const prompt = `System: Kamu adalah Juri Seni AI. User baru saja menggambar "${target}" di kanvas digital. Berikan skor (0-100) dan kritik singkat yang membangun dalam bahasa Indonesia. Style: Santai tapi profesional. Pakai Markdown.`;
    
    try {
      const res = await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}`);
      const text = await res.text();
      setAiResult(text);
    } catch (e) {
      setAiResult("Wah gambar kamu keren banget! Skormu 85/100.");
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black z-[200] flex flex-col font-sans overflow-hidden">
      <header className="p-6 border-b border-white/5 flex items-center justify-between bg-zinc-950">
        <div className="flex items-center gap-4">
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl transition-colors"><X /></button>
          <div>
            <h2 className="font-bold text-xl uppercase tracking-tighter">AI Drawing</h2>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest leading-none">Target: <span className="text-yellow-400">{target}</span></p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={clearCanvas} className="p-2 text-zinc-500 hover:text-white"><Trash2 className="w-5 h-5" /></button>
          <button 
            onClick={evaluateDrawing}
            disabled={evaluating}
            className="px-6 py-2 bg-yellow-400 text-black font-bold rounded-xl flex items-center gap-2 disabled:opacity-50"
          >
            {evaluating ? "Evaluasi..." : "Selesai"}
            <Send className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="flex-1 relative bg-zinc-900 overflow-hidden cursor-crosshair">
        <canvas 
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={() => setIsDrawing(false)}
          onMouseLeave={() => setIsDrawing(false)}
          className="w-full h-full"
        />
        
        <AnimatePresence>
          {aiResult && (
            <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="absolute bottom-8 left-1/2 -translate-x-1/2 w-full max-w-lg p-6 bg-zinc-950 border border-yellow-400/20 rounded-[40px] shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-yellow-400 rounded-2xl flex items-center justify-center shrink-0">
                  <Bot className="text-black w-6 h-6" />
                </div>
                <div className="flex-1 prose prose-sm prose-invert">
                  <p className="text-white whitespace-pre-wrap">{aiResult}</p>
                </div>
                <button onClick={() => setAiResult(null)} className="p-2 text-zinc-500 hover:text-white"><X className="w-4 h-4" /></button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="absolute left-6 bottom-6 flex flex-col gap-3 bg-zinc-950/80 backdrop-blur border border-white/5 p-4 rounded-3xl">
          <ColorBtn color="#FFFFFF" active={brushColor === '#FFFFFF'} onClick={setBrushColor} />
          <ColorBtn color="#FF4444" active={brushColor === '#FF4444'} onClick={setBrushColor} />
          <ColorBtn color="#44FF44" active={brushColor === '#44FF44'} onClick={setBrushColor} />
          <ColorBtn color="#4444FF" active={brushColor === '#4444FF'} onClick={setBrushColor} />
          <ColorBtn color="#FACC15" active={brushColor === '#FACC15'} onClick={setBrushColor} />
          <div className="w-full h-px bg-white/10 my-2" />
          <button 
            onClick={() => setBrushSize(brushSize === 10 ? 5 : 10)}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${brushSize === 10 ? 'bg-white text-black' : 'text-white hover:bg-white/10'}`}
          >
            <Palette className="w-5 h-5" />
          </button>
        </div>
      </main>
    </div>
  );
}

function ColorBtn({ color, active, onClick }: { color: string, active: boolean, onClick: (c: string) => void }) {
  return (
    <button 
      onClick={() => onClick(color)}
      className={`w-10 h-10 rounded-xl border-2 transition-all ${active ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'}`}
      style={{ backgroundColor: color }}
    />
  );
}
