import { useState, useRef, useEffect } from 'react';
import './MusicPlayer.css';

const MusicPlayer = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(err => {
          console.log('播放失败:', err);
        });
      }
      setIsPlaying(!isPlaying);
    }
  };

  // 自动播放（某些浏览器可能会阻止）
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = 0.4; // 设置音量为40%
      // 尝试自动���放
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.then(() => {
          setIsPlaying(true);
        }).catch(() => {
          // 自动播放被阻止，等待用户点击
          setIsPlaying(false);
        });
      }
    }
  }, []);

  return (
    <>
      <audio
        ref={audioRef}
        loop
        src="/audio/theme.m4a"
      />
      <button
        className={`music-player ${isPlaying ? 'playing' : ''}`}
        onClick={togglePlay}
        title={isPlaying ? '暂停音乐' : '播放音乐'}
      >
        <span className="music-icon">{isPlaying ? '🔊' : '🔇'}</span>
      </button>
    </>
  );
};

export default MusicPlayer;
