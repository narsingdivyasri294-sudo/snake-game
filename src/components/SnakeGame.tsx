import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RotateCcw, Play } from 'lucide-react';
import { Point, Direction, GameState } from '../types';
import { GRID_SIZE, INITIAL_SPEED } from '../constants';
import { cn } from '../lib/utils';

const CANVAS_SIZE = 400;
const CELL_SIZE = CANVAS_SIZE / GRID_SIZE;

export const SnakeGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>({
    snake: [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }],
    food: { x: 5, y: 5 },
    direction: Direction.UP,
    isGameOver: false,
    score: 0,
    highScore: 0,
  });
  const [isPaused, setIsPaused] = useState(true);
  const gameLoopRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);

  const generateFood = useCallback((snake: Point[]): Point => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const isOnSnake = snake.some(s => s.x === newFood.x && s.y === newFood.y);
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setGameState(prev => ({
      ...prev,
      snake: [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }],
      food: { x: 15, y: 15 },
      direction: Direction.UP,
      isGameOver: false,
      score: 0,
    }));
    setIsPaused(false);
  };

  const moveSnake = useCallback(() => {
    if (isPaused || gameState.isGameOver) return;

    setGameState(prev => {
      const head = { ...prev.snake[0] };
      switch (prev.direction) {
        case Direction.UP: head.y -= 1; break;
        case Direction.DOWN: head.y += 1; break;
        case Direction.LEFT: head.x -= 1; break;
        case Direction.RIGHT: head.x += 1; break;
      }

      // Wall collision
      if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        return { ...prev, isGameOver: true, highScore: Math.max(prev.highScore, prev.score) };
      }

      // Self collision
      if (prev.snake.some(s => s.x === head.x && s.y === head.y)) {
        return { ...prev, isGameOver: true, highScore: Math.max(prev.highScore, prev.score) };
      }

      const newSnake = [head, ...prev.snake];
      
      // Food collision
      if (head.x === prev.food.x && head.y === prev.food.y) {
        const newScore = prev.score + 10;
        return {
          ...prev,
          snake: newSnake,
          food: generateFood(newSnake),
          score: newScore,
        };
      }

      newSnake.pop();
      return { ...prev, snake: newSnake };
    });
  }, [isPaused, gameState.isGameOver, generateFood]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      setGameState(prev => {
        const d = prev.direction;
        if (e.key === 'ArrowUp' && d !== Direction.DOWN) return { ...prev, direction: Direction.UP };
        if (e.key === 'ArrowDown' && d !== Direction.UP) return { ...prev, direction: Direction.DOWN };
        if (e.key === 'ArrowLeft' && d !== Direction.RIGHT) return { ...prev, direction: Direction.LEFT };
        if (e.key === 'ArrowRight' && d !== Direction.LEFT) return { ...prev, direction: Direction.RIGHT };
        return prev;
      });
      if (e.key === ' ') setIsPaused(p => !p);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const animate = (time: number) => {
    const speed = Math.max(50, INITIAL_SPEED - Math.floor(gameState.score / 50) * 10);
    if (time - lastUpdateRef.current > speed) {
      moveSnake();
      lastUpdateRef.current = time;
    }

    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      
      // Grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 0.5;
      for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, CANVAS_SIZE);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * CELL_SIZE);
        ctx.lineTo(CANVAS_SIZE, i * CELL_SIZE);
        ctx.stroke();
      }

      // Food
      ctx.fillStyle = '#ec4899';
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#ec4899';
      ctx.beginPath();
      ctx.arc(
        gameState.food.x * CELL_SIZE + CELL_SIZE / 2,
        gameState.food.y * CELL_SIZE + CELL_SIZE / 2,
        CELL_SIZE / 3,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Snake
      gameState.snake.forEach((s, i) => {
        const opacity = Math.max(0.3, 1 - i / gameState.snake.length);
        ctx.fillStyle = `rgba(34, 211, 238, ${opacity})`;
        ctx.shadowBlur = i === 0 ? 20 : 0;
        ctx.shadowColor = '#22d3ee';
        
        // Draw rounded rectangle for snake segments
        const padding = 1;
        ctx.beginPath();
        ctx.roundRect(
          s.x * CELL_SIZE + padding,
          s.y * CELL_SIZE + padding,
          CELL_SIZE - padding * 2,
          CELL_SIZE - padding * 2,
          4
        );
        ctx.fill();
      });
    }
    gameLoopRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    gameLoopRef.current = requestAnimationFrame(animate);
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [moveSnake]);

  return (
    <div className="flex-1 w-full relative rounded-3xl bg-black border-2 border-white/10 overflow-hidden shadow-[0_0_50px_rgba(34,211,238,0.1)] flex flex-col items-center justify-center p-4 lg:p-8 min-h-[400px]">
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_#ffffff_1px,_transparent_1px)] bg-[size:32px_32px] pointer-events-none"></div>
      
      <div className="relative z-10 flex flex-col items-center gap-6 w-full max-w-lg">
        <div className="w-full flex justify-between items-center px-6 py-4 bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl shadow-lg">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wider text-white/40 font-mono">Score</span>
            <span className="text-2xl font-bold font-mono text-cyan-400 neon-text-cyan">{gameState.score}</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase tracking-wider text-white/40 font-mono flex items-center gap-1">
              <Trophy size={10} /> High Score
            </span>
            <span className="text-xl font-bold font-mono text-white/80">{gameState.highScore}</span>
          </div>
        </div>

        <div className="relative border border-white/5 rounded-2xl bg-black/40 backdrop-blur-sm overflow-hidden p-2 shadow-[0_0_30px_rgba(34,211,238,0.05)] w-full max-w-[400px] flex items-center justify-center">
          <canvas
            ref={canvasRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            className="block w-full max-w-[100%] aspect-square"
          />
          
          <AnimatePresence>
            {(isPaused || gameState.isGameOver) && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center rounded-xl"
              >
                {gameState.isGameOver ? (
                  <>
                    <h2 className="text-4xl font-bold text-neon-pink neon-text-pink mb-2">GAME OVER</h2>
                    <p className="text-white/60 mb-6">Your run came to an end. Ready for more?</p>
                    <button
                      onClick={resetGame}
                      className="px-8 py-3 bg-white text-black hover:bg-cyan-400 rounded-full font-bold hover:scale-105 transition active:scale-95 flex items-center gap-2"
                    >
                      <RotateCcw size={18} /> TRY AGAIN
                    </button>
                  </>
                ) : (
                  <>
                    <h2 className="text-4xl font-bold text-cyan-400 neon-text-cyan mb-2">PAUSED</h2>
                    <p className="text-white/60 mb-6">Press Space to resume or use arrow keys to move</p>
                    <button
                      onClick={() => setIsPaused(false)}
                      className="px-8 py-3 bg-white text-black hover:bg-cyan-400 rounded-full font-bold hover:scale-105 transition active:scale-95 flex items-center gap-2"
                    >
                      <Play size={18} fill="currentColor" /> RESUME
                    </button>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="text-[10px] text-white/40 font-mono uppercase tracking-widest text-center mt-2">
          Use Arrow Keys to Navigate • Space to Pause
        </div>
      </div>
    </div>
  );
};
