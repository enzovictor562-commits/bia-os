import React, { useCallback, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AuthTerminal } from './components/AuthTerminal';
import { TopBar, MobileSectionNav, type NavSectionId } from './components/TopBar';
import { MusicPlayerBar } from './components/MusicPlayerBar';
import { HeroHeader } from './components/HeroHeader';
import { ApologyBlock } from './components/ApologyBlock';
import { DashboardSection } from './components/DashboardSection';
import { CarinhoCardsSection } from './components/CarinhoCardsSection';
import { DiagnosticInventoryIdentity } from './components/DiagnosticInventoryIdentity';
import { CriticalAndChallenge } from './components/CriticalAndChallenge';
import { DiaryAndDaily } from './components/DiaryAndDaily';
import { NossaFotoOficial } from './components/NossaFotoOficial';
import { StoryAndPlans } from './components/StoryAndPlans';
import { ExtrasSection } from './components/ExtrasSection';
import { MUSIC_TRACKLIST } from './data/biaContent';
import {
  createMensagemBeatriz,
  createPromessa,
  fetchAcoesBeatriz,
  fetchMensagensBeatriz,
  fetchOfensivaFoguinho,
  fetchPromessas,
  logAcaoBeatriz,
  upsertOfensivaFoguinho,
  type AcaoBeatrizRow,
  type MensagemBeatrizRow,
  type OfensivaFoguinhoRow,
  type PromessaDeMeuAmorRow,
} from './services/supabaseClient';
import {
  INITIAL_OFENSIVA_DAYS,
  computeStreakState,
  getBrasiliaDateParts,
} from './utils/brasiliaTime';
import { playTerminalSound } from './utils/sound';

export default function App() {
  // Memory-only auth state: NEVER stored in localStorage, sessionStorage, or cookies
  const [userName, setUserName] = useState<string | null>(null);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // UI preferences (memory-only)
  const [activeSection, setActiveSection] = useState<NavSectionId>('todos');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [compactMode, setCompactMode] = useState(false);

  // Background MP3 Player state & persistent <audio> ref
  const bgAudioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicVolume, setMusicVolume] = useState(0.32);
  const [musicNotice, setMusicNotice] = useState<string | null>(null);

  // Deduplication guard for consecutive identical AcoesBeatriz inserts
  const lastLoggedRef = useRef<{ key: string; at: number } | null>(null);

  // Sync status
  const [syncOk, setSyncOk] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  // Termômetro de Saudade
  const [saudadeLevel, setSaudadeLevel] = useState(75);
  const [savingSaudade, setSavingSaudade] = useState(false);
  const [lastSaudadeSavedAt, setLastSaudadeSavedAt] = useState<string | null>(null);

  // Vales redeemed in session
  const [redeemedVales, setRedeemedVales] = useState<Record<string, string>>({});

  // Supabase tables state
  const [acoes, setAcoes] = useState<AcaoBeatrizRow[]>([]);
  const [loadingAcoes, setLoadingAcoes] = useState(false);
  const [errorAcoes, setErrorAcoes] = useState<string | null>(null);

  const [promessas, setPromessas] = useState<PromessaDeMeuAmorRow[]>([]);
  const [loadingPromessas, setLoadingPromessas] = useState(false);

  const [mensagens, setMensagens] = useState<MensagemBeatrizRow[]>([]);
  const [loadingMensagens, setLoadingMensagens] = useState(false);

  const [ofensiva, setOfensiva] = useState<OfensivaFoguinhoRow | null>(null);
  const [loadingOfensiva, setLoadingOfensiva] = useState(false);
  const [lightingFlame, setLightingFlame] = useState(false);

  const [toastNotice, setToastNotice] = useState<string | null>(null);

  // Unused reads reserved for state consistency
  void acoes;
  void loadingAcoes;
  void errorAcoes;

  const showToast = useCallback((text: string) => {
    setToastNotice(text);
    window.setTimeout(() => {
      setToastNotice((current) => (current === text ? null : current));
    }, 3200);
  }, []);

  const playTrackByIndex = useCallback(
    (index: number, shouldReloadSrc: boolean) => {
      const el = bgAudioRef.current;
      const track = MUSIC_TRACKLIST[index];
      if (!el || !track?.src) return;

      try {
        if (shouldReloadSrc || !el.src.endsWith(track.src)) {
          el.src = track.src;
          el.load();
        }
        el.volume = musicVolume;
        const playPromise = el.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(() => {
              setMusicPlaying(true);
              setMusicNotice(null);
            })
            .catch(() => {
              setMusicPlaying(false);
              setMusicNotice('Toque em "Tocar música" acima para iniciar a trilha.');
            });
        } else {
          setMusicPlaying(true);
          setMusicNotice(null);
        }
      } catch {
        setMusicPlaying(false);
        setMusicNotice('Toque em "Tocar música" acima para iniciar a trilha.');
      }
    },
    [musicVolume]
  );

  const handleToggleMusic = useCallback(() => {
    const el = bgAudioRef.current;
    if (!el) return;
    if (musicPlaying && !el.paused) {
      el.pause();
      setMusicPlaying(false);
      return;
    }
    playTrackByIndex(currentTrackIndex, false);
  }, [musicPlaying, currentTrackIndex, playTrackByIndex]);

  const handleSelectTrack = useCallback(
    (idx: number) => {
      setCurrentTrackIndex(idx);
      playTrackByIndex(idx, true);
    },
    [playTrackByIndex]
  );

  const handleNextTrack = useCallback(() => {
    const nextIdx = (currentTrackIndex + 1) % MUSIC_TRACKLIST.length;
    setCurrentTrackIndex(nextIdx);
    playTrackByIndex(nextIdx, true);
  }, [currentTrackIndex, playTrackByIndex]);

  const handleChangeMusicVolume = useCallback((vol: number) => {
    const clamped = Math.min(1, Math.max(0, vol));
    setMusicVolume(clamped);
    if (bgAudioRef.current) {
      bgAudioRef.current.volume = clamped;
    }
  }, []);

  const loadAllSupabaseData = useCallback(async () => {
    setIsSyncing(true);
    setLoadingAcoes(true);
    setLoadingPromessas(true);
    setLoadingMensagens(true);
    setLoadingOfensiva(true);

    const [acoesRes, promessasRes, mensagensRes, ofensivaRes] = await Promise.all([
      fetchAcoesBeatriz(20),
      fetchPromessas(),
      fetchMensagensBeatriz(),
      fetchOfensivaFoguinho(),
    ]);

    let anyError = false;

    if (acoesRes.error) {
      setErrorAcoes(acoesRes.error);
      anyError = true;
    } else {
      setErrorAcoes(null);
      setAcoes(acoesRes.data ?? []);
    }

    if (!promessasRes.error && promessasRes.data) {
      setPromessas(promessasRes.data);
    } else if (promessasRes.error) {
      anyError = true;
    }

    if (!mensagensRes.error && mensagensRes.data) {
      setMensagens(mensagensRes.data);
    } else if (mensagensRes.error) {
      anyError = true;
    }

    if (!ofensivaRes.error) {
      const brasiliaNow = getBrasiliaDateParts();
      let row = ofensivaRes.data;

      if (!row) {
        const initRes = await upsertOfensivaFoguinho(
          null,
          INITIAL_OFENSIVA_DAYS,
          brasiliaNow.isoDate
        );
        if (initRes.data) {
          row = initRes.data;
        } else {
          row = {
            id: 'local-foguinho-init',
            dias_seguidos: INITIAL_OFENSIVA_DAYS,
            ultimo_dia_brasilia: brasiliaNow.isoDate,
          };
          if (initRes.error) anyError = true;
        }
      } else {
        const streakState = computeStreakState(
          row.dias_seguidos,
          row.ultimo_dia_brasilia,
          brasiliaNow.isoDate
        );
        if (streakState.shouldPersistResetToZero) {
          const resetRes = await upsertOfensivaFoguinho(
            row.id,
            0,
            row.ultimo_dia_brasilia ?? brasiliaNow.isoDate
          );
          if (resetRes.data) {
            row = resetRes.data;
          } else {
            row = { ...row, dias_seguidos: 0 };
            if (resetRes.error) anyError = true;
          }
        }
      }

      setOfensiva(row);
    } else {
      anyError = true;
    }

    setSyncOk(!anyError);
    setLoadingAcoes(false);
    setLoadingPromessas(false);
    setLoadingMensagens(false);
    setLoadingOfensiva(false);
    setIsSyncing(false);
  }, []);

  const handleLogAction = useCallback(
    async (acao: string, detalhe: string) => {
      if (!userName) return;
      const cleanAcao = acao.trim();
      const cleanDetalhe = detalhe.trim();
      const dedupeKey = `${cleanAcao}|${cleanDetalhe}`;
      const nowMs = Date.now();
      if (
        lastLoggedRef.current &&
        lastLoggedRef.current.key === dedupeKey &&
        nowMs - lastLoggedRef.current.at < 2500
      ) {
        return;
      }
      lastLoggedRef.current = { key: dedupeKey, at: nowMs };

      playTerminalSound(soundEnabled, 'click');
      const res = await logAcaoBeatriz(userName, cleanAcao, cleanDetalhe);
      const now = getBrasiliaDateParts();
      if (res.data) {
        setAcoes((prev) => [res.data!, ...prev].slice(0, 20));
        setSyncOk(true);
      } else {
        setAcoes((prev) =>
          [
            {
              id: `local-${Date.now()}`,
              nome_digitado: userName,
              acao: cleanAcao,
              detalhe: cleanDetalhe,
              data_hora_br: now.brShortDateTime,
            },
            ...prev,
          ].slice(0, 20)
        );
        if (res.error) setSyncOk(false);
      }
    },
    [userName, soundEnabled]
  );

  const handleUnlock = async (nomeDigitado: string) => {
    setIsUnlocking(true);
    setAuthError(null);

    // Start background MP3 synchronously inside the login submit gesture for mobile compatibility
    playTrackByIndex(currentTrackIndex, false);

    const res = await logAcaoBeatriz(
      nomeDigitado,
      'login no portal',
      'Entrou no portal BiaOS v3.0'
    );

    const now = getBrasiliaDateParts();
    setUserName(nomeDigitado);
    playTerminalSound(soundEnabled, 'unlock');

    if (res.data) {
      setAcoes([res.data]);
      setSyncOk(true);
    } else {
      setAcoes([
        {
          id: `local-${Date.now()}`,
          nome_digitado: nomeDigitado,
          acao: 'login no portal',
          detalhe: 'Entrou no portal BiaOS v3.0',
          data_hora_br: now.brShortDateTime,
        },
      ]);
      if (res.error) setSyncOk(false);
    }

    setIsUnlocking(false);
    await loadAllSupabaseData();
  };

  const handleLockSession = () => {
    playTerminalSound(soundEnabled, 'click');
    if (bgAudioRef.current) {
      bgAudioRef.current.pause();
    }
    setMusicPlaying(false);
    setUserName(null);
    setActiveSection('todos');
  };

  const handleSaveSaudade = async (val: number) => {
    setSavingSaudade(true);
    await handleLogAction('registro de saudade', `Ajustou termômetro de saudade para ${val}%`);
    const now = getBrasiliaDateParts();
    setLastSaudadeSavedAt(now.timeText);
    setSavingSaudade(false);
    playTerminalSound(soundEnabled, 'success');
    showToast(`Saudade (${val}%) registrada em Brasília!`);
  };

  const handleRedeemVale = async (codigo: string, titulo: string) => {
    const now = getBrasiliaDateParts();
    const stamped = `${now.day}/${now.month} ${String(now.hour).padStart(2, '0')}:${String(now.minute).padStart(2, '0')}`;
    setRedeemedVales((prev) => ({ ...prev, [codigo]: stamped }));
    playTerminalSound(soundEnabled, 'success');
    await handleLogAction('RESGATE_VALE', `Resgatou ${codigo}: ${titulo}`);
    showToast(`${codigo} resgatado com sucesso!`);
  };

  const handleSendEmergencyMessage = async (motivo: string) => {
    if (!userName) return;
    playTerminalSound(soundEnabled, 'alert');
    await handleLogAction('alerta whatsapp', `Acionou alerta de emergência: ${motivo}`);
    const msgRes = await createMensagemBeatriz(userName, 'ALERTA_EMERGENCIA', motivo);
    if (msgRes.data) {
      setMensagens((prev) => [msgRes.data!, ...prev]);
    }
    showToast('Alerta registrado no sistema!');
  };

  const handleLightFlame = async () => {
    if (!userName) return;
    const brasilia = getBrasiliaDateParts();
    const streak = computeStreakState(
      ofensiva?.dias_seguidos,
      ofensiva?.ultimo_dia_brasilia,
      brasilia.isoDate
    );
    if (!streak.canLightToday) {
      showToast('A chama de hoje já está acesa!');
      return;
    }

    setLightingFlame(true);
    const validRemoteId =
      ofensiva?.id !== undefined &&
      ofensiva?.id !== null &&
      !String(ofensiva.id).startsWith('local-')
        ? ofensiva.id
        : null;
    const res = await upsertOfensivaFoguinho(
      validRemoteId,
      streak.nextDaysIfLit,
      brasilia.isoDate
    );

    if (res.data) {
      setOfensiva(res.data);
      setSyncOk(true);
    } else {
      setOfensiva({
        id: ofensiva?.id ?? 'local-foguinho',
        dias_seguidos: streak.nextDaysIfLit,
        ultimo_dia_brasilia: brasilia.isoDate,
      });
      if (res.error) setSyncOk(false);
    }

    playTerminalSound(soundEnabled, 'success');
    await handleLogAction(
      'atualizacao do foguinho',
      `Acendeu a chama da conexão (${streak.nextDaysIfLit} dia(s) seguido(s))`
    );
    setLightingFlame(false);
    showToast(`Chama acesa! ${streak.nextDaysIfLit} dia(s) seguido(s).`);
  };

  const handleSendMessage = async (titulo: string, mensagem: string): Promise<boolean> => {
    if (!userName) return false;
    const res = await createMensagemBeatriz(userName, titulo, mensagem);
    const now = getBrasiliaDateParts();
    if (res.data) {
      setMensagens((prev) => [res.data!, ...prev]);
      setSyncOk(true);
    } else {
      setMensagens((prev) => [
        {
          id: `local-msg-${Date.now()}`,
          nome_digitado: userName,
          titulo_ou_contexto: titulo,
          mensagem,
          data_hora_brasilia: now.isoTimestamp,
        },
        ...prev,
      ]);
      if (res.error) setSyncOk(false);
    }
    playTerminalSound(soundEnabled, 'success');
    await handleLogAction('envio de mensagem', `Enviou mensagem: ${titulo}`);
    showToast('Mensagem salva com horário de Brasília!');
    return true;
  };

  const handleAddPromessa = async (
    autor: string,
    texto: string,
    visibilidade: string
  ): Promise<boolean> => {
    const res = await createPromessa(autor, texto, visibilidade);
    const now = getBrasiliaDateParts();
    if (res.data) {
      setPromessas((prev) => [res.data!, ...prev]);
      setSyncOk(true);
    } else {
      setPromessas((prev) => [
        {
          id: `local-prom-${Date.now()}`,
          autor,
          texto,
          visibilidade,
          criado_em_brasilia: now.isoTimestamp,
        },
        ...prev,
      ]);
      if (res.error) setSyncOk(false);
    }
    playTerminalSound(soundEnabled, 'success');
    await handleLogAction('nova promessa', `Adicionou promessa de ${autor}`);
    showToast('Plano guardado com carinho nos nossos sonhos!');
    return true;
  };

  const brasilia = getBrasiliaDateParts();
  const streak = computeStreakState(
    ofensiva?.dias_seguidos,
    ofensiva?.ultimo_dia_brasilia,
    brasilia.isoDate
  );

  const showSection = (id: NavSectionId) => activeSection === 'todos' || activeSection === id;

  // Passive navigation: do not insert AcoesBeatriz on tab switches
  const handleSelectSection = (sec: NavSectionId) => {
    playTerminalSound(soundEnabled, 'click');
    setActiveSection(sec);
  };

  return (
    <MotionConfig reducedMotion="user">
      {/* Persistent audio element mounted across login & tab switches */}
      <audio
        ref={bgAudioRef}
        src={MUSIC_TRACKLIST[0]?.src ?? undefined}
        preload="metadata"
        onEnded={handleNextTrack}
        onPause={() => setMusicPlaying(false)}
        onPlay={() => setMusicPlaying(true)}
        className="hidden"
      />

      {!userName ? (
        <AuthTerminal
          onUnlock={handleUnlock}
          isSubmitting={isUnlocking}
          authError={authError}
        />
      ) : (
        <div className="relative min-h-screen bia-terminal-grid text-slate-100 flex flex-col overflow-x-hidden">
          <TopBar
            activeSection={activeSection}
            onSelectSection={handleSelectSection}
            syncOk={syncOk}
            isSyncing={isSyncing}
            soundEnabled={soundEnabled}
            onToggleSound={() => setSoundEnabled((s) => !s)}
            compactMode={compactMode}
            onToggleCompact={() => {
              playTerminalSound(soundEnabled, 'click');
              setCompactMode((c) => !c);
            }}
            onLockSession={handleLockSession}
          />

          <MobileSectionNav
            activeSection={activeSection}
            onSelectSection={handleSelectSection}
          />

          <AnimatePresence>
            {toastNotice && (
              <motion.div
                key={toastNotice}
                role="status"
                aria-live="polite"
                initial={{ opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="fixed bottom-4 right-3 left-3 sm:left-auto sm:right-4 z-50 px-4 py-2.5 rounded-xl bg-[#101329]/95 border border-fuchsia-300/35 text-xs font-medium text-rose-100 shadow-[0_12px_28px_-10px_rgba(192,38,211,0.35)] text-center sm:text-left"
              >
                {toastNotice}
              </motion.div>
            )}
          </AnimatePresence>

          <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-3.5 sm:px-6 py-7 sm:py-11 space-y-9 sm:space-y-12">
            <MusicPlayerBar
              currentTrackIndex={currentTrackIndex}
              isPlaying={musicPlaying}
              volume={musicVolume}
              playbackNotice={musicNotice}
              onTogglePlay={handleToggleMusic}
              onSelectTrack={handleSelectTrack}
              onNextTrack={handleNextTrack}
              onChangeVolume={handleChangeMusicVolume}
            />

            <HeroHeader
              userName={userName}
              saudadeLevel={saudadeLevel}
              onChangeSaudadeLevel={setSaudadeLevel}
              onSaveSaudade={handleSaveSaudade}
              savingSaudade={savingSaudade}
              lastSaudadeSavedAt={lastSaudadeSavedAt}
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-9 sm:space-y-12"
              >
                {showSection('dashboard') && (
                  <>
                    <ApologyBlock
                      onLogAction={handleLogAction}
                      onSendMessage={handleSendMessage}
                    />

                    <DashboardSection
                      userName={userName}
                      streakDays={streak.currentDays}
                      messagesCount={mensagens.length}
                      promisesCount={promessas.length}
                      redeemedValesCount={Object.keys(redeemedVales).length}
                      isSyncing={isSyncing}
                      onRefresh={loadAllSupabaseData}
                    />

                    <CarinhoCardsSection
                      userName={userName}
                      onAddPromessa={handleAddPromessa}
                    />
                  </>
                )}

                {showSection('diagnostico') && (
                  <DiagnosticInventoryIdentity
                    onLogAction={handleLogAction}
                    redeemedVales={redeemedVales}
                    onRedeemVale={handleRedeemVale}
                    compactMode={compactMode}
                  />
                )}

                {showSection('criticos') && (
                  <CriticalAndChallenge
                    userName={userName}
                    onLogAction={handleLogAction}
                    onSendEmergencyMessage={handleSendEmergencyMessage}
                  />
                )}

                {showSection('diario') && (
                  <DiaryAndDaily
                    userName={userName}
                    ofensiva={ofensiva}
                    loadingOfensiva={loadingOfensiva}
                    onLightFlame={handleLightFlame}
                    lightingFlame={lightingFlame}
                    mensagens={mensagens}
                    loadingMensagens={loadingMensagens}
                    onSendMessage={handleSendMessage}
                    onLogAction={handleLogAction}
                    compactMode={compactMode}
                  />
                )}

                {showSection('foto') && (
                  <NossaFotoOficial onLogPhotoOpen={async () => {}} />
                )}

                {showSection('historia') && (
                  <StoryAndPlans
                    userName={userName}
                    promessas={promessas}
                    loadingPromessas={loadingPromessas}
                    onAddPromessa={handleAddPromessa}
                  />
                )}

                {showSection('extras') && (
                  <ExtrasSection
                    onLogAction={handleLogAction}
                    onCollectSound={() => playTerminalSound(soundEnabled, 'collect')}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>

          <footer className="relative z-10 border-t border-fuchsia-200/10 bg-[#090c1a]/85 py-7 px-4 sm:px-6 text-center text-xs text-indigo-200/75">
            BiaOS v3.0 · Edição Beatriz · Feito com carinho pelo Enzo · Horário de Brasília (-03:00)
          </footer>
        </div>
      )}
    </MotionConfig>
  );
}
