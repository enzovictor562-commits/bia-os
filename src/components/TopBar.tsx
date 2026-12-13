import React from 'react';
import { Volume2, VolumeX, Lock, Minimize2, Maximize2, Heart } from 'lucide-react';

export type NavSectionId =
  | 'todos'
  | 'musica'
  | 'dashboard'
  | 'diagnostico'
  | 'criticos'
  | 'diario'
  | 'foto'
  | 'dialeto'
  | 'historia'
  | 'extras';

interface TopBarProps {
  activeSection: NavSectionId;
  onSelectSection: (section: NavSectionId) => void;
  syncOk: boolean;
  isSyncing: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  compactMode: boolean;
  onToggleCompact: () => void;
  onLockSession: () => void;
}

const SECTION_LINKS: { id: NavSectionId; label: string }[] = [
  { id: 'todos', label: 'Tudo' },
  { id: 'musica', label: 'Músicas' },
  { id: 'dashboard', label: 'Painel' },
  { id: 'diagnostico', label: 'Vales' },
  { id: 'criticos', label: 'Desafio' },
  { id: 'diario', label: 'Diário' },
  { id: 'foto', label: 'Foto' },
  { id: 'dialeto', label: 'Dialeto' },
  { id: 'historia', label: 'Momentos' },
  { id: 'extras', label: 'Cartas' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  onSelectSection,
  syncOk,
  isSyncing,
  soundEnabled,
  onToggleSound,
  compactMode,
  onToggleCompact,
  onLockSession,
}) => {
  const statusText = isSyncing
    ? 'Atualizando...'
    : syncOk
      ? 'Em sintonia'
      : 'Modo local';

  return (
    <header className="sticky top-0 z-40 border-b border-fuchsia-200/15 bg-[#0d1022]/95 shadow-[0_8px_28px_-16px_rgba(4,6,18,0.92)]">
      <div className="max-w-7xl mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2 sm:gap-3">
        {/* Brand & Subtle Warm Status */}
        <div className="flex-1 lg:flex-initial min-w-0 flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-fuchsia-500/25 to-violet-500/25 border border-fuchsia-300/30 flex items-center justify-center shrink-0">
            <Heart className="w-3.5 h-3.5 text-fuchsia-200 fill-fuchsia-300/30" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex items-center gap-2">
            <span className="font-editorial text-sm sm:text-base font-semibold tracking-tight text-rose-50 whitespace-nowrap">
              BiaOS v3.0
            </span>
            <span className="hidden xl:inline text-indigo-300/35" aria-hidden="true">
              ·
            </span>
            <span className="hidden xl:inline-flex items-center gap-1.5 text-[11px] font-medium text-indigo-200/75 whitespace-nowrap">
              <span
                aria-hidden="true"
                className={`w-1.5 h-1.5 rounded-full ${
                  syncOk ? 'bg-cyan-300' : 'bg-amber-300'
                }`}
              />
              {statusText}
            </span>
          </div>
        </div>

        {/* Single-line Desktop Navigation */}
        <nav aria-label="Navegação de seções" className="hidden lg:flex items-center gap-1 shrink-0">
          {SECTION_LINKS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-violet-600/35 via-fuchsia-600/30 to-rose-500/25 text-white border border-fuchsia-300/40'
                    : 'text-indigo-200/80 hover:text-white hover:bg-indigo-300/10 border border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Silenciar efeitos táteis' : 'Ativar efeitos táteis'}
            title={
              soundEnabled
                ? 'Efeitos sonoros táteis ativos (independente da música)'
                : 'Efeitos sonoros táteis desligados (música continua normal)'
            }
            className="bia-btn-secondary min-h-[40px] min-w-[40px] px-2 sm:px-2.5 rounded-xl text-indigo-100 flex items-center justify-center gap-1.5 text-xs font-medium cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-amber-200" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 text-indigo-300/60" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{soundEnabled ? 'Efeitos' : 'Sem SFX'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleCompact}
            aria-label={compactMode ? 'Alternar para leitura completa' : 'Alternar para leitura enxuta'}
            title={compactMode ? 'Leitura enxuta' : 'Leitura completa'}
            className="bia-btn-secondary min-h-[40px] min-w-[40px] px-2 sm:px-2.5 rounded-xl text-indigo-100 flex items-center justify-center gap-1.5 text-xs font-medium cursor-pointer"
          >
            {compactMode ? (
              <Maximize2 className="w-4 h-4 text-fuchsia-200" aria-hidden="true" />
            ) : (
              <Minimize2 className="w-4 h-4 text-indigo-200" aria-hidden="true" />
            )}
            <span className="hidden xl:inline">{compactMode ? 'Enxuto' : 'Completo'}</span>
          </button>

          <button
            type="button"
            onClick={onLockSession}
            aria-label="Trancar cantinho e sair"
            className="min-h-[40px] min-w-[40px] px-2.5 sm:px-3 rounded-xl bg-gradient-to-r from-violet-600/40 to-fuchsia-600/40 hover:from-violet-500/55 hover:to-fuchsia-500/55 border border-fuchsia-300/35 text-white text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Trancar</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export const MobileSectionNav: React.FC<{
  activeSection: NavSectionId;
  onSelectSection: (section: NavSectionId) => void;
}> = ({ activeSection, onSelectSection }) => (
  <nav
    aria-label="Atalhos de seções no celular"
    className="lg:hidden w-full max-w-full border-b border-fuchsia-200/15 bg-[#101329]/95 px-3 py-2 overflow-x-auto"
  >
    <div className="flex items-center gap-2 w-max">
      {SECTION_LINKS.map((item) => {
        const active = activeSection === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectSection(item.id)}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              active
                ? 'bia-btn-primary text-white'
                : 'bia-btn-secondary text-indigo-100'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  </nav>
);
