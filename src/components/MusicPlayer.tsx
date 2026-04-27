import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Music2, Activity } from 'lucide-react';
import { DEMO_TRACKS } from '../constants';
import { cn } from '../lib/utils';

export const MusicPlayer: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const visualizerCanvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);

  const currentTrack = DEMO_TRACKS[currentIndex];

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(console.error);
      }
      setIsPlaying(!isPlaying);
    }
  };

  const skip = (direction: 'next' | 'prev') => {
    let nextIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
    if (nextIndex >= DEMO_TRACKS.length) nextIndex = 0;
    if (nextIndex < 0) nextIndex = DEMO_TRACKS.length - 1;
    setCurrentIndex(nextIndex);
    setIsPlaying(true);
    setProgress(0);
  };

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(console.error);
    }
  }, [currentIndex]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p || 0);
    }
  };

  // Simple visualizer effect
  useEffect(() => {
    const canvas = visualizerCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bars = 20;
    const barWidth = canvas.width / bars;
    const heights = Array(bars).fill(0).map(() => Math.random() * 20);

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      for (let i = 0; i < bars; i++) {
        if (isPlaying) {
          // React to playback
          heights[i] += (Math.random() - 0.5) * 5;
          heights[i] = Math.min(Math.max(2, heights[i]), canvas.height);
        } else {
          // Settle down
          heights[i] *= 0.9;
        }

        const x = i * barWidth;
        const h = heights[i];
        
        const grad = ctx.createLinearGradient(0, canvas.height, 0, 0);
        grad.addColorStop(0, '#22d3ee');
        grad.addColorStop(1, '#ec4899');
        
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x + 2, canvas.height - h, barWidth - 4, h, 2);
        ctx.fill();
        
        // Glow
        if (isPlaying) {
          ctx.shadowBlur = 10;
          ctx.shadowColor = i % 2 === 0 ? '#22d3ee' : '#ec4899';
        } else {
          ctx.shadowBlur = 0;
        }
      }
      
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isPlaying]);

  return (
    <div className="glass p-6 rounded-3xl w-full flex flex-col gap-6 flex-1">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={() => skip('next')}
      />

      <h3 className="text-xs font-semibold text-white/40 uppercase tracking-widest">Visualizer</h3>

      <div className="flex flex-col gap-4">
        <canvas ref={visualizerCanvasRef} width={400} height={40} className="w-full h-16 opacity-80" />
      </div>

      <div className="flex flex-col gap-1 mt-auto">
        <span className="text-[10px] uppercase tracking-widest text-cyan-400 font-mono font-bold neon-text-cyan flex items-center gap-2">
          <Music2 size={10} /> NOW PLAYING
        </span>
        <div className="flex items-center gap-4 mt-2">
          <div className="w-14 h-14 rounded-xl overflow-hidden border border-white/20 relative shadow-lg">
            <img 
              src={currentTrack.cover} 
              alt={currentTrack.title}
              className={cn("w-full h-full object-cover transition-transform duration-1000", isPlaying && "scale-110")}
            />
          </div>
          <div className="flex flex-col overflow-hidden">
            <div className="font-bold text-lg text-white truncate">{currentTrack.title}</div>
            <div className="text-xs text-white/40 uppercase tracking-tighter truncate">{currentTrack.artist}</div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-[10px] font-mono text-white/40 uppercase">
          <span>{Math.floor((audioRef.current?.currentTime || 0) / 60)}:{(Math.floor(audioRef.current?.currentTime || 0) % 60).toString().padStart(2, '0')}</span>
          <span>{Math.floor((audioRef.current?.duration || 0) / 60) || 0}:{(Math.floor(audioRef.current?.duration || 0) % 60 || 0).toString().padStart(2, '0')}</span>
        </div>
        <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-gradient-to-r from-cyan-400 to-pink-500 shadow-[0_0_10px_rgba(34,211,238,0.5)]"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ type: 'spring', bounce: 0, duration: 0.1 }}
          />
        </div>
      </div>

      <div className="flex items-center justify-center gap-8 py-2">
        <button 
          onClick={() => skip('prev')}
          className="p-2 text-white/60 hover:text-white transition-colors"
        >
          <SkipBack size={20} fill="currentColor" />
        </button>
        
        <button 
          onClick={togglePlay}
          className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-transform shadow-lg shadow-white/10"
        >
          {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
        </button>

        <button 
          onClick={() => skip('next')}
          className="p-2 text-white/60 hover:text-white transition-colors"
        >
          <SkipForward size={20} fill="currentColor" />
        </button>
      </div>

      <div className="flex items-center justify-between border-t border-white/10 pt-4 mt-2">
        <div className="flex items-center gap-3 text-white/40">
          <Volume2 size={14} />
          <div className="w-24 h-1 bg-white/10 rounded-full overflow-hidden">
            <div className="w-2/3 h-full bg-white/60 rounded-full" />
          </div>
        </div>
        <div className={cn(
          "flex items-center gap-2 text-[10px] uppercase font-mono tracking-widest transition-colors",
          isPlaying ? "text-cyan-400" : "text-white/20"
        )}>
          <Activity size={12} /> Sync
        </div>
      </div>
    </div>
  );
};
