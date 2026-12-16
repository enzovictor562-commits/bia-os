import React, { useState } from 'react';
import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Heart,
  Send,
  Check,
} from 'lucide-react';
import { PLAYLIST_TRILHA } from '../data/playlist';
import { formatAudioTime } from '../utils/visualizerMath';
import { playTactileSfx } from '../utils/soundEffects';
import { formatMusicRequestMessage, validateSongRequestInput } from '../utils/musicRequest';

interface MusicShowcaseProps {
  currentTrackIndex: number;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  playbackNotice: string | null;
  soundEnabled: boolean;
  onTogglePlay: () => void;
  onSelectTrack: (index: number) => void;
  onNextTrack: () => void;
  onPrevTrack: () => void;
  onSeek: (timeSec: number) => void;
  onChangeVolume: (vol: number) => void;
  onToggleSound: () => void;
  onSendMessage?: (titulo: string, mensagem: string) => Promise<boolean>;
}

const EqualizerBars: React.FC<{ playing: boolean }> = ({ playing }) => (
  <span
    aria-hidden="true"
    data-testid="editorial-equalizer"
    className="inline-flex items-end gap-[3px] h-4 px-1 shrink-0"
  >
    <span
      data-playing={playing ? 'true' : 'false'}
      style={{ '--eq-dur': '0.78s', '--eq-delay': '0s', '--eq-rest': '0.45' } as React.CSSProperties}
      className="bia-eq-bar w-[2.5px] h-full rounded-full bg-amber-200"
    />
    <span
      data-playing={playing ? 'true' : 'false'}
      style={{ '--eq-dur': '0.96s', '--eq-delay': '0.18s', '--eq-rest': '0.85' } as React.CSSProperties}
      className="bia-eq-bar w-[2.5px] h-full rounded-full bg-rose-300"
    />
    <span
      data-playing={playing ? 'true' : 'false'}
      style={{ '--eq-dur': '0.72s', '--eq-delay': '0.32s', '--eq-rest': '0.58' } as React.CSSProperties}
      className="bia-eq-bar w-[2.5px] h-full rounded-full bg-amber-100"
    />
  </span>
);

export const MusicShowcase: React.FC<MusicShowcaseProps> = ({
  currentTrackIndex,
  isPlaying,
  currentTime,
  duration,
  volume,
  playbackNotice,
  soundEnabled,
  onTogglePlay,
  onSelectTrack,
  onNextTrack,
  onPrevTrack,
  onSeek,
  onChangeVolume,
  onToggleSound,
  onSendMessage,
}) => {
  const [songRequest, setSongRequest] = useState('');
  const [songError, setSongError] = useState<string | null>(null);
  const [sendingRequest, setSendingRequest] = useState(false);
  const [requestSavedNotice, setRequestSavedNotice] = useState<string | null>(null);

  const activeTrack = PLAYLIST_TRILHA[currentTrackIndex] ?? PLAYLIST_TRILHA[0];
  const progressPercent =
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  const handleSubmitSongRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateSongRequestInput(songRequest);
    if (!check.valid) {
      setSongError(check.error);
      setRequestSavedNotice(null);
      return;
    }
    if (!onSendMessage) return;
    setSongError(null);
    setSendingRequest(true);
    const formatted = formatMusicRequestMessage(check.cleaned);
    const ok = await onSendMessage('Pedido de música', formatted);
    setSendingRequest(false);
    if (ok) {
      setSongRequest('');
      setRequestSavedNotice('Pedido salvo!');
    }
  };

  return (
    <section
      id="sec-musica"
      aria-labelledby="heading-musica-especial"
      className="scroll-mt-20 rounded-3xl bg-[#101222] border border-amber-200/18 p-5 sm:p-9 space-y-8 shadow-[0_24px_54px_-28px_rgba(4,6,18,0.92)]"
    >
      {/* Clean Editorial Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-amber-200/12">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-amber-200/85">
            <span>Trilha sonora do nosso cantinho</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[11px] tabular-nums">
              {currentTrackIndex + 1}/{PLAYLIST_TRILHA.length}
            </span>
          </div>
          <h2
            id="heading-musica-especial"
            className="font-editorial text-2xl sm:text-3xl font-semibold text-white text-balance"
          >
            Vitrola Editorial · Nossa Trilha
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            const next = !soundEnabled;
            onToggleSound();
            if (next) playTactileSfx(true, 'click');
          }}
          aria-pressed={soundEnabled}
          className="bia-btn-secondary min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-medium text-indigo-100 inline-flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap"
        >
          {soundEnabled ? (
            <Volume2 className="w-4 h-4 text-amber-200 shrink-0" aria-hidden="true" />
          ) : (
            <VolumeX className="w-4 h-4 text-indigo-300/60 shrink-0" aria-hidden="true" />
          )}
          <span>{soundEnabled ? 'Efeitos táteis ativos' : 'Efeitos táteis mudos'}</span>
        </button>
      </div>

      {/* Main Editorial Vinyl & Active Song Spread */}
      <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] items-center gap-7 sm:gap-10 py-1">
        {/* Minimalist Pure-CSS Spinning Vinyl Disc */}
        <div className="flex flex-col items-center gap-3 mx-auto md:mx-0">
          <div
            data-testid="editorial-vinyl"
            data-playing={isPlaying ? 'true' : 'false'}
            aria-hidden="true"
            className="bia-vinyl-disc relative w-40 h-40 sm:w-44 sm:h-44 rounded-full border border-amber-200/25 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.9)] flex items-center justify-center"
            style={{
              background:
                'repeating-radial-gradient(circle at center, #0d0f1d 0px, #0d0f1d 3px, #191c31 4px, #121526 5px)',
            }}
          >
            {/* Subtle vinyl highlight arc */}
            <div
              className="pointer-events-none absolute inset-2 rounded-full border border-white/10"
            />
            {/* Warm editorial center label */}
            <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-[#881337] via-[#9f1239] to-[#b45309] border border-amber-200/45 flex flex-col items-center justify-center text-center p-1">
              <span className="font-mono text-[8px] tracking-widest text-amber-100/90 uppercase">
                BiaOS
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-[#0b0d1b] border border-amber-100/60 mt-0.5" />
            </div>
          </div>

          <span className="font-mono text-[11px] text-amber-100/75 tabular-nums">
            {isPlaying ? 'Girando agora' : 'Disco em repouso'}
          </span>
        </div>

        {/* Song Info, Equalizer & Scrubbable Progress */}
        <div className="min-w-0 space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-rose-200/80">
              <span className="font-mono text-[11px] tracking-wider text-amber-200/90">
                {activeTrack.faixaLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeTrack.artista}</span>
            </div>

            <div className="flex items-center gap-3 min-w-0">
              <h3 className="font-editorial text-3xl sm:text-4xl font-semibold text-amber-50 leading-tight truncate">
                {activeTrack.titulo}
              </h3>
              <EqualizerBars playing={isPlaying} />
            </div>

            <p className="font-editorial italic text-sm sm:text-base text-indigo-100/80 leading-relaxed max-w-xl">
              &ldquo;{activeTrack.dedicatoria}&rdquo;
            </p>
          </div>

          {/* Thin Clickable / Scrubbable Progress Bar */}
          <div className="space-y-2 pt-1">
            <label htmlFor="music-showcase-progress" className="sr-only">
              Progresso da música atual
            </label>
            <input
              id="music-showcase-progress"
              type="range"
              min={0}
              max={duration > 0 ? duration : 100}
              step={0.5}
              value={duration > 0 ? Math.min(currentTime, duration) : 0}
              onChange={(e) => onSeek(Number(e.target.value))}
              style={{
                background: `linear-gradient(90deg, #fbbf24 0%, #fb7185 ${progressPercent}%, rgba(199, 210, 254, 0.14) ${progressPercent}%)`,
              }}
              className="bia-audio-range w-full cursor-pointer"
            />
            <div className="flex items-center justify-between font-mono text-xs text-amber-100/80 tabular-nums">
              <span>{formatAudioTime(currentTime)}</span>
              <span>
                {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
              </span>
            </div>
          </div>

          {/* Touch-Friendly Controls + Volume */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onPrevTrack}
                aria-label="Música anterior"
                className="bia-btn-secondary min-h-[46px] min-w-[46px] px-3.5 rounded-xl text-amber-100 inline-flex items-center justify-center cursor-pointer"
              >
                <SkipBack className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onTogglePlay}
                className="bia-btn-amber min-h-[48px] px-6 py-2.5 rounded-xl text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Pausar</span>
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
                aria-label="Próxima música"
                className="bia-btn-secondary min-h-[46px] min-w-[46px] px-3.5 rounded-xl text-amber-100 inline-flex items-center justify-center cursor-pointer"
              >
                <SkipForward className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#14172b] border border-amber-200/15 min-h-[46px]">
              <Volume2 className="w-4 h-4 text-amber-200 shrink-0" aria-hidden="true" />
              <label htmlFor="music-showcase-volume" className="sr-only">
                Volume da música
              </label>
              <input
                id="music-showcase-volume"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => onChangeVolume(Number(e.target.value))}
                style={{
                  background: `linear-gradient(90deg, #fde68a 0%, #fb7185 ${volume * 100}%, rgba(199, 210, 254, 0.14) ${volume * 100}%)`,
                }}
                className="bia-audio-range w-24 cursor-pointer"
              />
              <span className="font-mono text-[11px] text-amber-100/80 tabular-nums w-9 text-right">
                {Math.round(volume * 100)}%
              </span>
            </div>
          </div>

          {playbackNotice && (
            <p className="text-xs text-amber-200/90 leading-relaxed">{playbackNotice}</p>
          )}
        </div>
      </div>

      {/* Clean Track Toggle across all playlist tracks */}
      <div className="pt-5 border-t border-amber-200/12 space-y-3">
        <p className="text-xs text-indigo-200/75">
          Escolha uma das faixas da nossa trilha ({PLAYLIST_TRILHA.length} músicas)
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {PLAYLIST_TRILHA.map((track, idx) => {
            const active = idx === currentTrackIndex;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onSelectTrack(idx)}
                aria-pressed={active}
                className={`min-h-[82px] p-4 sm:p-5 rounded-2xl border text-left flex items-center justify-between gap-4 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#1a162d] border-amber-300/55 text-white'
                    : 'bg-[#13162a] border-indigo-300/15 text-indigo-100/80 hover:border-amber-200/35 hover:text-white'
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-amber-200/85">
                    <span className="font-mono">{track.faixaLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{track.artista}</span>
                  </div>
                  <p className="font-editorial text-lg font-semibold text-white truncate">
                    {track.titulo}
                  </p>
                </div>

                {active ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <EqualizerBars playing={isPlaying} />
                  </div>
                ) : (
                  <Heart className="w-4 h-4 text-rose-300/45 shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Discreet Song Request Block saving directly into MensagensBeatriz */}
      {onSendMessage && (
        <div className="pt-5 border-t border-amber-200/12 space-y-3">
          <div className="space-y-1">
            <h3 className="font-editorial text-lg sm:text-xl font-semibold text-amber-50">
              Pedir uma música
            </h3>
            <p className="text-xs text-indigo-200/75">
              Sugira o nome da música (e o cantor, se quiser) para entrar na nossa vitrola.
            </p>
          </div>

          <form
            onSubmit={handleSubmitSongRequest}
            noValidate
            className="flex flex-col sm:flex-row sm:items-center gap-2.5"
          >
            <label htmlFor="music-request-input" className="sr-only">
              Nome da música e cantor
            </label>
            <input
              id="music-request-input"
              type="text"
              value={songRequest}
              onChange={(e) => {
                setSongRequest(e.target.value);
                if (songError) setSongError(null);
                if (requestSavedNotice) setRequestSavedNotice(null);
              }}
              placeholder="Ex.: Aliança — Tribalistas"
              className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-[#13162a] border border-amber-200/18 text-sm text-white placeholder:text-indigo-200/45 focus:outline-none focus:border-amber-200/55"
            />
            <button
              type="submit"
              disabled={sendingRequest}
              className="bia-btn-secondary min-h-[46px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-amber-100 inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55 shrink-0 whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5 text-amber-200 shrink-0" aria-hidden="true" />
              <span>{sendingRequest ? 'Enviando...' : 'Enviar pedido'}</span>
            </button>
          </form>

          {songError && (
            <p role="alert" className="text-xs text-rose-300">
              {songError}
            </p>
          )}

          {requestSavedNotice && (
            <p
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-1.5 text-xs text-amber-200/95"
            >
              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{requestSavedNotice}</span>
            </p>
          )}
        </div>
      )}
    </section>
  );
};
