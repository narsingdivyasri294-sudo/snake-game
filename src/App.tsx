import React from 'react';
import { motion } from 'motion/react';
import { Gamepad2, Headphones, Sparkles, Terminal } from 'lucide-react';
import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer } from './components/MusicPlayer';

const App: React.FC = () => {
  return (
    <div className="flex flex-col h-screen w-full relative">
      {/* Background Mesh Gradients */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-cyan-500/20 blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/20 blur-[120px]"></div>
      </div>

      {/* Header Area -> Top Navigation Bar */}
      <nav className="relative z-10 h-16 shrink-0 flex items-center justify-between px-6 lg:px-8 bg-black/40 backdrop-blur-xl border-b border-white/10 w-full hover:bg-black/50 transition-colors">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-400 to-purple-500 flex items-center justify-center">
            <div className="w-4 h-4 bg-white rounded-sm rotate-45"></div>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white hidden sm:flex items-center gap-2">
            NEON_PULSE
          </h1>
        </div>
        
        {/* Navigation Links and preserved badges */}
        <div className="hidden lg:flex items-center gap-8 text-sm font-medium text-white/60">
          <a href="#" className="flex items-center gap-2 text-cyan-400">
            <Gamepad2 size={16} /> GAME
          </a>
          <a href="#" className="flex items-center gap-2 hover:text-white transition-colors">
            <Headphones size={16} /> AUDIO
          </a>
          <div className="h-8 w-[1px] bg-white/10 mx-2"></div>
          <div className="flex items-center gap-2 text-white/40 uppercase tracking-widest text-xs">
            <Terminal size={14} /> System Online
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 flex flex-col lg:flex-row gap-6 p-6 overflow-hidden w-full max-w-[1600px] mx-auto">
        {/* Left Sidebar Info */}
        <aside className="w-full lg:w-64 flex flex-col gap-6 shrink-0 overflow-y-auto hide-scrollbar order-3 lg:order-1">
           <motion.div 
             whileHover={{ y: -5 }}
             className="glass p-6 flex flex-col gap-4 flex-1"
           >
              <h3 className="text-xs font-semibold text-white/40 uppercase tracking-widest mb-2 flex items-center gap-2">
                <Sparkles size={14} /> How to play
              </h3>
              <p className="text-white/60 text-xs leading-relaxed">
                Use your arrow keys to navigate the pulse. Collect binary fragments to grow your string. Don't touch the perimeter or your own tail.
              </p>
              <div className="flex flex-col gap-2 pt-2">
                <span className="px-2 py-1 bg-white/5 border border-white/10 rounded text-[9px] text-white/60 font-mono w-max">ARROW_UP</span>
                <span className="px-2 py-1 bg-white/5 border border-white/10 rounded text-[9px] text-white/60 font-mono w-max">SPACE_BAR</span>
              </div>
           </motion.div>

           <div className="glass p-6 flex flex-col gap-4 select-none opacity-80">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-white/40 uppercase tracking-widest">Global Ranking</span>
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              </div>
              <div className="flex flex-col gap-3 mt-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-white/40">USER_X{i * 42}</span>
                    <span className="text-cyan-400">{1000 - i * 150} PTS</span>
                  </div>
                ))}
              </div>
           </div>
        </aside>

        {/* Center Window - Snake Game */}
        <section className="flex-1 min-h-[400px] flex flex-col order-1 lg:order-2 overflow-hidden">
          <SnakeGame />
        </section>

        {/* Right Window - Music Player */}
        <aside className="w-full lg:w-80 flex flex-col gap-6 shrink-0 overflow-y-auto hide-scrollbar order-2 lg:order-3">
          <MusicPlayer />
        </aside>
      </main>
    </div>
  );
};

export default App;
