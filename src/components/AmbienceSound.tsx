import React, { useState, useEffect, useRef } from "react";
import "./styles/AmbienceSound.css";

interface Song {
  id: string;
  title: string;
  src: string;
}

const SONGS: Song[] = [
  { id: "1", title: "Song 1", src: "/video/1.mp3" },
  { id: "2", title: "Song 2", src: "/video/2.mp3" },
  { id: "3", title: "Song 3", src: "/video/3.mp3" },
];

const AmbienceSound: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentSongId, setCurrentSongId] = useState<string>("1");
  const [volume, setVolume] = useState<number>(0.3);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentSong = SONGS.find((s) => s.id === currentSongId) || SONGS[0];

  // Sync volume with audio element
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // Handle play/pause and track changes
  useEffect(() => {
    if (!audioRef.current) return;

    if (isPlaying) {
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch((error) => {
          console.warn("Audio playback interrupted or blocked:", error);
          setIsPlaying(false);
        });
      }
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying, currentSongId]);

  const togglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const handleSongChange = (id: string) => {
    setCurrentSongId(id);
    if (!isPlaying) {
      setIsPlaying(true);
    }
  };

  return (
    <div className={`ambience-block ${isExpanded ? "expanded" : "compact"}`}>
      <audio
        ref={audioRef}
        src={currentSong.src}
        loop
        preload="auto"
      />

      {/* Main Bar / Toggle */}
      <div className="ambience-header" onClick={() => setIsExpanded(!isExpanded)}>
        <button
          className={`ambience-play-btn ${isPlaying ? "playing" : ""}`}
          onClick={(e) => {
            e.stopPropagation();
            togglePlay();
          }}
          title={isPlaying ? "Pause Music" : "Play Music"}
        >
          {isPlaying ? (
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
              <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>

        {/* Animated Equalizer Waveform */}
        <div className={`ambience-waveform ${isPlaying ? "active" : ""}`}>
          <span className="bar bar-1"></span>
          <span className="bar bar-2"></span>
          <span className="bar bar-3"></span>
          <span className="bar bar-4"></span>
        </div>

        <span className="ambience-title">{currentSong.title}</span>

        <button className="ambience-expand-btn" title="Toggle Sound Panel">
          <svg
            viewBox="0 0 24 24"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            style={{ transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.3s" }}
          >
            <polyline points="18 15 12 9 6 15"></polyline>
          </svg>
        </button>
      </div>

      {/* Expanded Controls Panel */}
      {isExpanded && (
        <div className="ambience-panel">
          <div className="ambience-soundscape-selector">
            <span className="ambience-label">SELECT SONG</span>
            <div className="ambience-options">
              {SONGS.map((song) => (
                <button
                  key={song.id}
                  className={`soundscape-btn ${currentSongId === song.id ? "active" : ""}`}
                  onClick={() => handleSongChange(song.id)}
                >
                  🎵 {song.title}
                </button>
              ))}
            </div>
          </div>

          <div className="ambience-volume-control">
            <span className="ambience-label">VOLUME</span>
            <div className="volume-slider-wrap">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
              </svg>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="volume-range"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AmbienceSound;
