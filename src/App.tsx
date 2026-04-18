import React from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  return (
    <div className="h-screen w-full bg-bg-base text-text-main grid grid-rows-[auto_1fr_auto] gap-5 p-[30px] font-sans screen-tear">
      <header className="flex justify-between items-center px-2.5 z-10 relative">
        <div 
          className="text-2xl glitch-text text-neon-cyan" 
          data-text="SYS.OVERRIDE // SNAKE_PROTOCOL"
        >
          SYS.OVERRIDE // SNAKE_PROTOCOL
        </div>
      </header>

      <main className="flex justify-center items-center relative h-full w-full min-h-0 overflow-hidden z-10">
        <SnakeGame />
      </main>

      <div className="w-full max-w-[1024px] mx-auto z-10 relative brutal-border bg-surface-base p-1">
        <MusicPlayer />
      </div>
    </div>
  );
}
