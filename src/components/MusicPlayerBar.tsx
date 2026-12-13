import React from 'react';
import { Disc3, Music2, Pause, Play, SkipForward, Volume2, AudioWaveform } from 'lucide-react';
import { PLAYLIST_TRILHA } from '../data/playlist';
import { formatAudioTime } from '../utils/visualizerMath';

interface MusicPlayerBarProps {
  currentTrackIndex: number;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  playbackNotice: string | null;
  onTogglePlay: () => void;
  onSelectTrack: (index: number) => void;
  onNextTrack: () => void;
  onChangeVolume: (vol: number) => void;
  onOpenStudio: () => void;
}

export const MusicPlayerBar: React.FC<MusicPlayerBarProps> = ({
  currentTrackIndex,
  isPlaying,
  currentTime,
  duration,
  volume,
  playbackNotice,
  onTogglePlay,
  onSelectTrack,
  onNextTrack,
  onChangeVolume,
  onOpenStudio,
}) => {
  const activeTrack = PLAYLIST_TRILHA[currentTrackIndex] ?? PLAYLIST_TRILHA[0];

  return (
    <section
      aria-label="Barra rápida da trilha sonora"
      className="bia-card rounded-3xl p-4 sm:p-5 space-y-3.5 border border-amber-200/20"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
        {/* Track Info */}
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div
            className={`w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500/25 via-rose-500/25 to-fuchsia-500/20 border border-amber-200/35 flex items-center justify-center shrink-0 ${
              isPlaying ? 'shadow-[0_0_22px_-4px_rgba(245,158,11,0.45)]' : ''
            }`}
          >
            <Disc3
              className={`w-5 h-5 text-amber-200 ${isPlaying ? 'animate-spin' : ''}`}
              style={isPlaying ? { animationDuration: '5s' } : undefined}
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0 space-y-0.5">
            <p className="font-mono text-[11px] text-amber-200/90 flex items-center gap-1.5">
              <Music2 className="w-3.5 h-3.5 text-rose-300 shrink-0" aria-hidden="true" />
              <span>
                {isPlaying ? 'Tocando agora' : 'Trilha pronta'} ·{' '}
                <span className="tabular-nums">
                  {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
                </span>
              </span>
            </p>
            <h2 className="font-editorial text-base sm:text-lg font-semibold text-white truncate">
              {activeTrack.titulo}, {activeTrack.artista}
            </h2>
            <p className="text-xs text-indigo-200/80 line-clamp-1">{activeTrack.dedicatoria}</p>
          </div>
        </div>

        {/* Main Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onTogglePlay}
            className="bia-btn-amber min-h-[44px] px-4 py-2 rounded-xl text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Pausar</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Tocar</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onNextTrack}
            aria-label="Trocar para próxima música"
            className="bia-btn-secondary min-h-[44px] px-3.5 py-2 rounded-xl text-indigo-100 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <SkipForward className="w-4 h-4 text-amber-200 shrink-0" aria-hidden="true" />
            <span>Próxima</span>
          </button>

          <button
            type="button"
            onClick={onOpenStudio}
            className="bia-btn-secondary min-h-[44px] px-3.5 py-2 rounded-xl text-amber-100 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <AudioWaveform className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
            <span>Visualizador</span>
          </button>

          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#10142d] border border-indigo-300/20 min-h-[44px]">
            <Volume2 className="w-4 h-4 text-amber-200 shrink-0" aria-hidden="true" />
            <label htmlFor="music-volume-slider" className="sr-only">
              Volume da trilha musical
            </label>
            <input
              id="music-volume-slider"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => onChangeVolume(Number(e.target.value))}
              className="w-16 accent-amber-400 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Quick Track Switcher */}
      <div className="pt-2.5 border-t border-amber-200/10 flex flex-wrap items-center gap-2">
        {PLAYLIST_TRILHA.map((track, idx) => {
          const active = idx === currentTrackIndex;
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => onSelectTrack(idx)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-amber-500/20 border border-amber-300/50 text-amber-50'
                  : 'bg-[#10142d] border border-indigo-300/20 text-indigo-200/80 hover:text-white'
              }`}
            >
              {idx + 1}. {track.titulo} ({track.artista})
            </button>
          );
        })}
      </div>

      {playbackNotice && (
        <p className="font-mono text-[11px] text-amber-200/90">{playbackNotice}</p>
      )}
    </section>
  );
};
