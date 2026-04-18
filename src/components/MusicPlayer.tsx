import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX } from 'lucide-react';
import { tracks } from '../data/tracks';

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = tracks[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Auto-play was prevented
          setIsPlaying(false);
        });
      }
    } else if (!isPlaying && audioRef.current) {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % tracks.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleTrackEnd = () => {
    nextTrack();
  };

  return (
    <footer className="bg-transparent p-5 md:grid md:grid-cols-[250px_1fr_150px] lg:grid-cols-[300px_1fr_200px] flex flex-col items-center gap-5 w-full uppercase font-mono">
      <div className="flex items-center gap-[15px] w-full">
        <div className="w-[50px] h-[50px] bg-bg-base border-[2px] border-neon-cyan flex items-center justify-center text-neon-pink text-2xl animate-pulse">
          _0x
        </div>
        <div className="flex flex-col">
          <h4 className="text-[14px] font-bold mb-1 text-neon-cyan tracking-widest">{currentTrack.title}</h4>
          <p className="text-[12px] text-neon-pink opacity-80">SRC: {currentTrack.artist}</p>
        </div>
      </div>

      <div className="flex flex-col items-center gap-4 w-full">
        <div className="flex items-center gap-6">
          <button onClick={prevTrack} className="text-neon-pink hover:text-neon-cyan transition-colors bg-transparent border-none cursor-pointer">
            <SkipBack size={24} />
          </button>
          <button onClick={togglePlay} className="w-[50px] h-[50px] brutal-border bg-bg-base text-neon-cyan flex items-center justify-center hover:bg-neon-cyan hover:text-black transition-colors cursor-pointer">
            {isPlaying ? <Pause size={24} className="fill-current" /> : <Play size={24} className="fill-current ml-1" />}
          </button>
          <button onClick={nextTrack} className="text-neon-pink hover:text-neon-cyan transition-colors bg-transparent border-none cursor-pointer">
            <SkipForward size={24} />
          </button>
        </div>
        <div className="w-full max-w-[400px] h-2 bg-bg-base border border-neon-pink relative overflow-hidden">
          <div className="h-full bg-neon-cyan relative" style={{ width: `${progress}%` }}>
            <div className="absolute top-0 bottom-0 right-0 w-2 bg-white blur-[2px]"></div>
          </div>
        </div>
      </div>

      <div className="text-right w-full flex flex-col items-end md:block">
        <div className="text-[10px] text-text-main tracking-widest mb-2 flex items-center justify-end">
          <span className="w-2 h-2 bg-neon-cyan mr-2 shadow-[0_0_8px_var(--color-neon-cyan)] animate-ping"></span>
          SYS.AUDIO_LINK
        </div>
        <div className="text-neon-pink text-[14px] tracking-widest mb-3">
          IDX_0{currentTrackIndex + 1} // 0{tracks.length}
        </div>
        <button 
          onClick={() => setIsMuted(!isMuted)}
          className="text-neon-cyan hover:text-neon-pink transition-colors"
        >
          {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
      </div>

      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnd}
      />
    </footer>
  );
}
