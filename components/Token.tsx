
import React, { useMemo, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getCoords, CELL_SIZE } from '../constants';
import { Shield, Cpu } from 'lucide-react';

interface TokenProps {
  position: number;
  type: 'knight' | 'robot';
  color: string;
  isTurn: boolean;
}

const Token: React.FC<TokenProps> = ({ position, type, color, isTurn }) => {
  const coords = useMemo(() => getCoords(position), [position]);
  const [prevPos, setPrevPos] = useState(position);

  const isMoving = position !== prevPos;

  useEffect(() => {
    setPrevPos(position);
  }, [position]);

  return (
    <motion.div
      initial={false}
      animate={{ 
        x: coords.x - (CELL_SIZE / 2), 
        y: coords.y - (CELL_SIZE / 2),
      }}
      transition={{ 
        type: 'spring', 
        stiffness: 90, 
        damping: 12,
        mass: 1.2
      }}
      className="absolute flex items-center justify-center pointer-events-none coin-3d"
      style={{ 
        width: CELL_SIZE, 
        height: CELL_SIZE, 
        zIndex: isTurn ? 100 : 80,
        transformStyle: 'preserve-3d'
      }}
    >
      <motion.div 
        className="relative flex items-center justify-center"
        animate={isMoving ? {
          z: [0, 80, 0], // Jumping in Z-axis
          scale: [1, 1.2, 1],
          rotateY: [0, 360],
        } : {
          z: isTurn ? [10, 25, 10] : 0 // Floating idle
        }}
        transition={{ 
          duration: isMoving ? 0.5 : 2, 
          repeat: isMoving ? 0 : Infinity,
          ease: "easeInOut" 
        }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Dynamic Floor Shadow */}
        <motion.div 
          className="absolute rounded-full bg-black/40 blur-lg"
          animate={{
            scale: isMoving ? [1, 0.5, 1] : isTurn ? [1, 1.2, 1] : 1,
            opacity: isMoving ? [0.6, 0.2, 0.6] : 0.4
          }}
          style={{ width: '80%', height: '80%', transform: 'rotateX(90deg) translateZ(-30px)' }}
        />

        {/* 3D Coin Body (Cylinder Approximation) */}
        <div className="relative w-14 h-14" style={{ transformStyle: 'preserve-3d' }}>
          {/* Top Face */}
          <div 
            className={`absolute inset-0 rounded-full border-4 shadow-2xl flex items-center justify-center overflow-hidden transition-all duration-500 transform translate-z-[8px] ${isTurn ? 'ring-4 ring-white/50' : ''}`}
            style={{ 
              backgroundColor: color,
              borderColor: 'rgba(255, 255, 255, 0.6)',
              backgroundImage: `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.8) 0%, transparent 70%, rgba(0,0,0,0.4) 100%)`,
              boxShadow: `inset 0 0 10px rgba(0,0,0,0.5)`
            }}
          >
            {type === 'knight' ? (
              <Shield className="w-7 h-7 text-white drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)]" />
            ) : (
              <Cpu className="w-7 h-7 text-white drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)]" />
            )}
            <motion.div 
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -skew-x-12 translate-x-[-200%]"
              animate={{ translate: ['-200%', '200%'] }}
              transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
            />
          </div>

          {/* Side Thickness (The Edge) */}
          <div 
            className="absolute inset-0 rounded-full border-2 border-black/20"
            style={{ 
              backgroundColor: color, 
              filter: 'brightness(0.4)',
              transform: 'translateZ(4px) scale(0.98)'
            }}
          />
          
          {/* Bottom Face */}
          <div 
            className="absolute inset-0 rounded-full"
            style={{ 
              backgroundColor: '#000', 
              transform: 'translateZ(0px)'
            }}
          />
        </div>

        {/* Floating Label */}
        <div className={`absolute -top-16 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full text-[10px] uppercase font-black tracking-[0.2em] text-white border-2 transition-all duration-300 shadow-2xl backdrop-blur-xl ${isTurn ? 'bg-amber-600 border-amber-300 opacity-100 scale-110 -translate-y-2' : 'bg-slate-900/80 border-white/10 opacity-60 scale-90'}`}>
          {type === 'knight' ? 'Hero' : 'Nemesis'}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Token;
