
import React, { useEffect, useRef } from 'react';
import { BOARD_SIZE, CELL_SIZE, GRID_SIZE, SNAKES_AND_LADDERS, getCoords } from '../constants';

interface BoardProps {
  highlightedCell?: number | null;
  highlightColor?: string;
}

const Board: React.FC<BoardProps> = ({ highlightedCell, highlightColor = '#fbbf24' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const animate = (time: number) => {
      drawBoard(time);
      requestRef.current = requestAnimationFrame(animate);
    };

    const drawBoard = (time: number) => {
      ctx.clearRect(0, 0, BOARD_SIZE, BOARD_SIZE);

      // 1. Board Surface (Ebony Wood Pattern)
      const gradient = ctx.createRadialGradient(BOARD_SIZE/2, BOARD_SIZE/2, 0, BOARD_SIZE/2, BOARD_SIZE/2, BOARD_SIZE);
      gradient.addColorStop(0, '#2a241a');
      gradient.addColorStop(1, '#1a160f');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, BOARD_SIZE, BOARD_SIZE);

      // 2. Grid with subtle bevels
      for (let i = 0; i < GRID_SIZE; i++) {
        for (let j = 0; j < GRID_SIZE; j++) {
          const isEven = (i + j) % 2 === 0;
          
          // Cell background
          ctx.fillStyle = isEven ? 'rgba(251, 191, 36, 0.04)' : 'rgba(251, 191, 36, 0.01)';
          ctx.fillRect(i * CELL_SIZE, j * CELL_SIZE, CELL_SIZE, CELL_SIZE);
          
          // Cell trim
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.08)';
          ctx.lineWidth = 1;
          ctx.strokeRect(i * CELL_SIZE + 2, j * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4);
        }
      }

      // 3. Highlight target cell (Glow from beneath)
      if (highlightedCell && highlightedCell > 0) {
        const coords = getCoords(highlightedCell);
        const pulse = (Math.sin(time * 0.005) + 1) * 0.5;
        
        ctx.save();
        ctx.beginPath();
        ctx.shadowBlur = 30;
        ctx.shadowColor = highlightColor;
        ctx.rect(coords.x - CELL_SIZE/2 + 5, coords.y - CELL_SIZE/2 + 5, CELL_SIZE - 10, CELL_SIZE - 10);
        ctx.strokeStyle = highlightColor;
        ctx.globalAlpha = 0.6 + pulse * 0.4;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
      }

      // 4. Snakes and Ladders (Realistic Rendering)
      SNAKES_AND_LADDERS.forEach(item => {
        const start = getCoords(item.start);
        const end = getCoords(item.end);
        if (item.type === 'SNAKE') {
          drawSnake(ctx, start, end, time);
        } else {
          drawLadder(ctx, start, end, time);
        }
      });
      
      // 5. Board Bezel / Outer Frame
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 4;
      ctx.strokeRect(0, 0, BOARD_SIZE, BOARD_SIZE);
    };

    const drawSnake = (ctx: CanvasRenderingContext2D, start: {x: number, y: number}, end: {x: number, y: number}, time: number) => {
      const slowTime = time * 0.002;
      const wave = Math.sin(slowTime) * 12;
      
      const cp1x = start.x + (end.x - start.x) * 0.5 + 50 + wave;
      const cp1y = start.y + (end.y - start.y) * 0.25;
      const cp2x = start.x + (end.x - start.x) * 0.5 - 50 - wave;
      const cp2y = start.y + (end.y - start.y) * 0.75;

      // Drop Shadow
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(start.x + 5, start.y + 5);
      ctx.bezierCurveTo(cp1x + 5, cp1y + 5, cp2x + 5, cp2y + 5, end.x + 5, end.y + 5);
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.filter = 'blur(6px)';
      ctx.stroke();
      ctx.restore();

      // Body (Tubular Gradient)
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, end.x, end.y);
      const snakeGrad = ctx.createLinearGradient(start.x, start.y, end.x, end.y);
      snakeGrad.addColorStop(0, '#15803d');
      snakeGrad.addColorStop(0.5, '#16a34a');
      snakeGrad.addColorStop(1, '#15803d');
      ctx.strokeStyle = snakeGrad;
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Scales Shine
      ctx.setLineDash([4, 10]);
      ctx.lineDashOffset = -time * 0.04;
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.setLineDash([]);

      // Head
      ctx.beginPath();
      ctx.arc(start.x, start.y, 14, 0, Math.PI * 2);
      ctx.fillStyle = '#14532d';
      ctx.fill();
      
      // Eyes
      ctx.fillStyle = '#ef4444';
      const eyeP = (Math.sin(time * 0.01) + 1) * 0.5;
      ctx.globalAlpha = 0.4 + eyeP * 0.6;
      ctx.beginPath(); ctx.arc(start.x - 5, start.y - 4, 3, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(start.x + 5, start.y - 4, 3, 0, Math.PI*2); ctx.fill();
      ctx.globalAlpha = 1.0;
    };

    const drawLadder = (ctx: CanvasRenderingContext2D, start: {x: number, y: number}, end: {x: number, y: number}, time: number) => {
      const bob = Math.sin(time * 0.003) * 8;
      const glint = (time * 0.001) % 1;

      // Connecting Beam
      ctx.beginPath();
      ctx.moveTo(start.x, start.y + bob);
      ctx.lineTo(end.x, end.y + bob);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.15)';
      ctx.lineWidth = 8;
      ctx.stroke();

      [start, end].forEach((pos, i) => {
        const offset = i === 0 ? bob : -bob;
        ctx.save();
        ctx.translate(pos.x, pos.y + offset);
        ctx.rotate(time * 0.001);
        
        // 3D Coin Effect (Layers)
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#fbbf24';
        
        // Face
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fillStyle = '#fbbf24';
        ctx.fill();
        
        // Highlight
        const g = ctx.createLinearGradient(-12, -12, 12, 12);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(glint, 'rgba(255,255,255,0.8)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fill();
        
        ctx.restore();
      });
    };

    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [highlightedCell, highlightColor]);

  return (
    <div className="relative board-3d">
      {/* 3D Side Walls (The "Wood" Depth) */}
      <div className="absolute top-[4px] left-0 w-full h-[600px] bg-amber-950/80 rounded-lg transform translate-z-[-20px]" />
      <div className="absolute top-0 -left-[4px] w-[600px] h-full bg-amber-900/60 rounded-lg transform rotate-y-90 origin-left translate-z-[-20px]" />
      
      <div className="relative rounded-lg overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.8)] border-[6px] border-amber-900/80 bg-[#1e1b15]">
        <canvas ref={canvasRef} width={BOARD_SIZE} height={BOARD_SIZE} className="block" />
        <div className="absolute inset-0 pointer-events-none grid grid-cols-10 grid-rows-10">
          {Array.from({ length: 100 }, (_, i) => {
            const row = Math.floor(i / 10);
            const col = i % 10;
            const displayNum = (9 - row) * 10 + (row % 2 === 0 ? (col + 1) : (10 - col));
            return (
              <div key={i} className="flex items-center justify-center text-[11px] text-amber-200/10 font-black font-cinzel select-none">
                {displayNum}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Board;
