import React, { useState, useEffect, useCallback, useRef } from 'react';

const GRID_SIZE = 20;
const INITIAL_SPEED = 150;
const MIN_SPEED = 60;
const SPEED_DECREMENT = 3;

type Point = { x: number; y: number };

const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 15 },
  { x: 10, y: 16 },
  { x: 10, y: 17 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 };

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 10, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  
  const directionRef = useRef(direction);
  const speedRef = useRef(INITIAL_SPEED);

  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood: Point;
    let isOccupied = true;
    while (isOccupied) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      isOccupied = currentSnake.some((segment) => segment.x === newFood.x && segment.y === newFood.y);
    }
    return newFood!;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    setHasStarted(true);
    setFood(generateFood(INITIAL_SNAKE));
    speedRef.current = INITIAL_SPEED;
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ') {
        if (gameOver) resetGame();
        else if (!hasStarted) setHasStarted(true);
        else setIsPaused((p) => !p);
        return;
      }

      const currentDir = directionRef.current;
      
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDir.y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDir.y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDir.x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDir.x !== -1) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver, hasStarted]);

  useEffect(() => {
    if (gameOver || isPaused || !hasStarted) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y,
        };

        // Check wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore((s) => {
            const newScore = s + 10;
            if (newScore > highScore) setHighScore(newScore);
            return newScore;
          });
          setFood(generateFood(newSnake));
          speedRef.current = Math.max(MIN_SPEED, speedRef.current - SPEED_DECREMENT);
        } else {
          newSnake.pop(); // Remove tail if no food eaten
        }

        return newSnake;
      });
    };

    const intervalId = setInterval(moveSnake, speedRef.current);
    return () => clearInterval(intervalId);
  }, [food, gameOver, isPaused, hasStarted, generateFood, highScore]);

  // Create grid cells
  const gridCells = [];
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      const isSnakeHead = snake[0].x === x && snake[0].y === y;
      const isSnakeBody = !isSnakeHead && snake.some((segment) => segment.x === x && segment.y === y);
      const isFood = food.x === x && food.y === y;

      gridCells.push(
        <div
          key={`${x}-${y}`}
          className={`w-full h-full rounded-sm transition-all duration-75
            ${isSnakeHead ? 'bg-neon-cyan shadow-[0_0_10px_var(--color-neon-cyan)] z-10' : ''}
            ${isSnakeBody ? 'bg-[#00aacc] shadow-[0_0_10px_var(--color-neon-cyan)]' : ''}
            ${isFood ? 'bg-neon-pink shadow-[0_0_15px_var(--color-neon-pink)]' : ''}
            ${!isSnakeHead && !isSnakeBody && !isFood ? 'bg-[#111]' : ''}
          `}
        />
      );
    }
  }

  return (
    <div className="flex flex-col items-center w-full h-full justify-center">
      <div className="fixed top-[30px] right-[40px] flex gap-[30px] font-mono z-50">
        <div className="brutal-border bg-surface-base px-4 py-2 flex flex-col items-center text-center">
          <span className="text-[10px] text-neon-pink uppercase tracking-widest">DATA_CORRUPTION</span>
          <span className="text-[20px] text-neon-cyan leading-none mt-1 glitch-text" data-text={score.toString().padStart(4, '0')}>{score.toString().padStart(4, '0')}</span>
        </div>
        <div className="brutal-border bg-surface-base px-4 py-2 flex flex-col items-center text-center">
          <span className="text-[10px] text-neon-pink uppercase tracking-widest">PEAK_ANOMALY</span>
          <span className="text-[20px] text-neon-cyan leading-none mt-1 glitch-text" data-text={highScore.toString().padStart(4, '0')}>{highScore.toString().padStart(4, '0')}</span>
        </div>
      </div>

      <div className="relative group">
        <div className="canvas-border">
          <div 
            className="grid gap-0 bg-black rounded"
            style={{
              gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
              width: '600px',
              height: '360px',
            }}
          >
            {gridCells}
          </div>
        </div>

        {(!hasStarted || gameOver || isPaused) && (
          <div className="absolute inset-0 bg-bg-base/90 flex flex-col items-center justify-center z-40 backdrop-blur-[2px]">
            {gameOver ? (
              <>
                <h2 className="text-4xl font-bold text-neon-pink font-mono mb-4 glitch-text" data-text="SYSTEM FAILURE">SYSTEM FAILURE</h2>
                <p className="text-neon-cyan mb-8 font-mono text-lg uppercase tracking-widest">FINAL ANOMALY: {score}</p>
                <button 
                  onClick={resetGame}
                  className="px-6 py-3 bg-bg-base text-neon-cyan border-[3px] border-neon-cyan font-mono text-lg tracking-widest hover:bg-neon-cyan hover:text-black transition-all z-50 shadow-[6px_6px_0px_var(--color-neon-pink)] uppercase"
                >
                  REBOOT_SEQUENCE
                </button>
              </>
            ) : !hasStarted ? (
              <button 
                onClick={() => setHasStarted(true)}
                className="px-6 py-3 bg-bg-base text-neon-cyan border-[3px] border-neon-cyan font-mono text-lg tracking-widest hover:bg-neon-cyan hover:text-black transition-all z-50 shadow-[6px_6px_0px_var(--color-neon-pink)] uppercase"
              >
                INITIALIZE
              </button>
            ) : (
              <div className="text-3xl font-bold text-neon-cyan font-mono tracking-widest glitch-text" data-text="TIME_LOCKED">
                TIME_LOCKED
              </div>
            )}
          </div>
        )}
      </div>
      
      <div className="mt-8 w-full text-center text-[14px] text-text-dim font-mono tracking-widest uppercase">
        <span className="text-neon-pink">A/W/S/D</span>: NAVIGATE • <span className="text-neon-cyan">SPACE</span>: TOGGLE_LOCK
      </div>
    </div>
  );
}
