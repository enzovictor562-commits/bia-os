import React from 'react';
import { Disc3, Music2, Pause, Play, SkipForward, Volume2 } from 'lucide-react';
import { ALIANCA_DEDICATORIA, MUSIC_TRACKLIST } from '../data/biaContent';

interface MusicPlayerBarProps {
  currentTrackIndex: number;
  isPlaying: boolean;
  volume: number;
  playbackNotice: string | null;
  onTogglePlay: () => void;
  onSelectTrack: (index: number) => void;
  onNextTrack: () => void;
  onChangeVolume: (vol: number) => void;
}

export const MusicPlayerBar: React.FC<MusicPlayerBarProps> = ({
  currentTrackIndex,
  isPlaying,
  volume,
  playbackNotice,
  onTogglePlay,
  onSelectTrack,
  onNextTrack,
  onChangeVolume,
}) => {
  const activeTrack = MUSIC_TRACKLIST[currentTrackIndex] ?? MUSIC_TRACKLIST[0];

  return (
    <section
      aria-label="Trilha sonora especial do BiaOS"
      className="bia-card rounded-3xl p-4 sm:p-6 space-y-4 border border-fuchsia-300/25"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Track Info */}
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div
            className={`w-11 h-11 rounded-2xl bg-gradient-to-br from-fuchsia-500/30 to-cyan-500/25 border border-fuchsia-300/40 flex items-center justify-center shrink-0 ${
              isPlaying ? 'shadow-[0_0_22px_-4px_rgba(217,70,239,0.55)]' : ''
            }`}
          >
            <Disc3
              className={`w-5 h-5 text-fuchsia-200 ${isPlaying ? 'animate-spin' : ''}`}
              style={isPlaying ? { animationDuration: '5s' } : undefined}
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0 space-y-0.5">
            <p className="font-mono text-[11px] text-cyan-200 flex items-center gap-1.5">
              <Music2 className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" aria-hidden="true" />
              <span>{isPlaying ? 'Tocando agora no cantinho' : 'Trilha sonora pronta'}</span>
            </p>
            <h2 className="font-editorial text-base sm:text-lg font-semibold text-white truncate">
              {activeTrack.titulo}, {activeTrack.artista}
            </h2>
            <p className="text-xs text-indigo-200/80 line-clamp-1">{activeTrack.dedicatoria}</p>
          </div>
        </div>

        {/* Main Controls */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onTogglePlay}
            className="bia-btn-primary min-h-[44px] px-4 py-2 rounded-xl text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Pausar música</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Tocar música</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onNextTrack}
            aria-label="Trocar para próxima música"
            className="bia-btn-secondary min-h-[44px] px-3.5 py-2 rounded-xl text-indigo-100 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <SkipForward className="w-4 h-4 text-cyan-300 shrink-0" aria-hidden="true" />
            <span>Trocar faixa</span>
          </button>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#10142d] border border-indigo-300/20 min-h-[44px]">
            <Volume2 className="w-4 h-4 text-fuchsia-200 shrink-0" aria-hidden="true" />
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
              className="w-20 accent-fuchsia-400 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Track Selector + Aliança Special Dedication */}
      <div className="pt-3 border-t border-fuchsia-200/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {MUSIC_TRACKLIST.map((track, idx) => {
            const active = idx === currentTrackIndex;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onSelectTrack(idx)}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-fuchsia-500/25 border border-fuchsia-300/50 text-white'
                    : 'bg-[#10142d] border border-indigo-300/20 text-indigo-200/80 hover:text-white'
                }`}
              >
                {idx + 1}. {track.titulo} ({track.artista})
              </button>
            );
          })}
        </div>

        <p className="font-editorial italic text-xs sm:text-sm text-rose-200/90">
          {ALIANCA_DEDICATORIA.titulo}, {ALIANCA_DEDICATORIA.artista}: &ldquo;{ALIANCA_DEDICATORIA.verso}&rdquo;
        </p>
      </div>

      {playbackNotice && (
        <p className="font-mono text-[11px] text-amber-200/90">{playbackNotice}</p>
      )}
    </section>
  );
};
