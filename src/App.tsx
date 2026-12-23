import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AuthTerminal } from './components/AuthTerminal';
import { TopBar, MobileSectionNav, type NavSectionId } from './components/TopBar';
import { MusicPlayerBar } from './components/MusicPlayerBar';
import { MusicShowcase } from './components/MusicShowcase';
import { HeroHeader } from './components/HeroHeader';
import { DashboardSection } from './components/DashboardSection';
import { CarinhoCardsSection } from './components/CarinhoCardsSection';
import { DiagnosticInventoryIdentity } from './components/DiagnosticInventoryIdentity';
import { CriticalAndChallenge } from './components/CriticalAndChallenge';
import { DiaryAndDaily } from './components/DiaryAndDaily';
import { NossaFotoOficial } from './components/NossaFotoOficial';
import { VersiculoDestaque } from './components/VersiculoDestaque';
import { NossoDialetoBook } from './components/NossoDialetoBook';
import { NossosMomentosSection } from './components/NossosMomentosSection';
import { StoryAndPlans } from './components/StoryAndPlans';
import { ExtrasSection } from './components/ExtrasSection';
import { ChristmasAtmosphere } from './components/ChristmasAtmosphere';
import { ArvoreDeRecados } from './components/ArvoreDeRecados';
import { RoteiroProximaIda } from './components/RoteiroProximaIda';
import { CadernoCoisasBoas } from './components/CadernoCoisasBoas';
import { Cronometro2035 } from './components/Cronometro2035';
import { PLAYLIST_TRILHA } from './data/playlist';
import {
  createDictionaryEntry,
  createMensagemBeatriz,
  createPromessa,
  createRecadoArvore,
  deleteMensagemBeatriz,
  fetchAcoesBeatriz,
  fetchDictionaryEntries,
  fetchMensagensBeatriz,
  fetchOfensivaFoguinho,
  fetchPromessas,
  fetchRecadosArvore,
  logAcaoBeatriz,
  markRecadoArvoreLido,
  subscribeDictionaryEntries,
  updateMensagemBeatriz,
  upsertOfensivaFoguinho,
  type AcaoBeatrizRow,
  type DictionaryEntryRow,
  type MensagemBeatrizRow,
  type OfensivaFoguinhoRow,
  type PromessaDeMeuAmorRow,
  type RecadoArvoreRow,
} from './services/supabaseClient';
import {
  INITIAL_OFENSIVA_DAYS,
  computeStreakState,
  getBrasiliaDateParts,
} from './utils/brasiliaTime';
import { validateBeatrizAccess } from './utils/authValidation';
import { mergeDialectEntries, type DialectAuthor } from './utils/dialectHelpers';
import { initMobileSfxUnlock, playTactileSfx } from './utils/soundEffects';
import {
  getNextThemeOverride,
  getThemeOverrideLabel,
  msUntilNextLocalMidnight,
  resolveThemeMode,
  type ThemeOverrideMode,
} from './utils/seasonalTheme';
import {
  STARTER_ARVORE_RECADOS,
  formatCoisaBoaMensagemTitle,
  formatRoteiroMensagemBody,
  formatRoteiroMensagemTitle,
  isCoisaBoaMensagem,
  isCoisaBoaPromessa,
  isRoteiroMensagem,
  parseCoisaBoaFromMensagem,
  parseRoteiroFromMensagem,
  type CoisaBoaRecord,
  type RecadoArvoreRecord,
  type RecadoAutor,
  type RoteiroCategoria,
  type RoteiroItemRecord,
} from './utils/newBlocksHelpers';

export default function App() {
  // Memory-only auth state: NEVER stored in localStorage, sessionStorage, or cookies
  const [userName, setUserName] = useState<string | null>(null);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // UI preferences (memory-only)
  const [activeSection, setActiveSection] = useState<NavSectionId>('todos');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [compactMode, setCompactMode] = useState(false);

  // Seasonal Christmas theme (strictly 'auto' by default — turns off automatically Dec 26)
  const [themeOverride, setThemeOverride] = useState<ThemeOverrideMode>('auto');
  const [lightsPaused, setLightsPaused] = useState(false);
  const [localCalendarTick, setLocalCalendarTick] = useState(0);
  const resolvedTheme = resolveThemeMode(new Date(), themeOverride);
  // Keep dependency explicit so midnight re-renders recalculate seasonal theme cleanly
  void localCalendarTick;

  // Single persistent <audio> element so only one track ever plays at a time
  const bgAudioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicCurrentTime, setMusicCurrentTime] = useState(0);
  const [musicDuration, setMusicDuration] = useState(0);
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

  const [dialectEntries, setDialectEntries] = useState<DictionaryEntryRow[]>([]);
  const [loadingDialect, setLoadingDialect] = useState(false);
  const [errorDialect, setErrorDialect] = useState<string | null>(null);

  // New blocks state (Árvore de Recados, Roteiro da Próxima Ida, Caderno de Coisas Boas)
  const [recadosArvore, setRecadosArvore] = useState<RecadoArvoreRecord[]>(STARTER_ARVORE_RECADOS);
  const [usingStarterRecados, setUsingStarterRecados] = useState(true);
  const [loadingRecados, setLoadingRecados] = useState(false);
  const [errorRecados, setErrorRecados] = useState<string | null>(null);

  const [roteiroItens, setRoteiroItens] = useState<RoteiroItemRecord[]>([]);
  const [loadingRoteiro, setLoadingRoteiro] = useState(false);
  const [errorRoteiro, setErrorRoteiro] = useState<string | null>(null);

  const [coisasBoas, setCoisasBoas] = useState<CoisaBoaRecord[]>([]);
  const [loadingCoisasBoas, setLoadingCoisasBoas] = useState(false);
  const [errorCoisasBoas, setErrorCoisasBoas] = useState<string | null>(null);

  const [toastNotice, setToastNotice] = useState<string | null>(null);

  // Unused reads reserved for state consistency
  void acoes;
  void loadingAcoes;
  void errorAcoes;

  // Bind mobile Web Audio unlock on first touch/pointer gesture
  useEffect(() => {
    return initMobileSfxUnlock();
  }, []);

  // Apply data-theme attribute globally so all sections honor automatic Dec 26 reversion
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolvedTheme);
  }, [resolvedTheme]);

  // Schedule automatic check right after local midnight (so Dec 25 -> Dec 26 reverts live)
  useEffect(() => {
    let timerId: number;
    const schedule = () => {
      const waitMs = msUntilNextLocalMidnight(new Date());
      timerId = window.setTimeout(() => {
        setLocalCalendarTick((n) => n + 1);
        schedule();
      }, waitMs);
    };
    schedule();
    return () => window.clearTimeout(timerId);
  }, []);

  // Subscribe to realtime dictionary_entries inserts while authenticated
  useEffect(() => {
    if (!userName) return;
    return subscribeDictionaryEntries((entry) => {
      setDialectEntries((prev) => mergeDialectEntries(prev, entry));
    });
  }, [userName]);

  const showToast = useCallback((text: string) => {
    setToastNotice(text);
    window.setTimeout(() => {
      setToastNotice((current) => (current === text ? null : current));
    }, 3200);
  }, []);

  const playTrackByIndex = useCallback(
    (index: number, shouldReloadSrc: boolean) => {
      const el = bgAudioRef.current;
      const track = PLAYLIST_TRILHA[index];
      if (!el || !track?.src) return;

      try {
        if (shouldReloadSrc || !el.src.endsWith(track.src)) {
          el.pause();
          el.currentTime = 0;
          setMusicCurrentTime(0);
          setMusicDuration(0);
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
              setMusicNotice('Toque em "Tocar música" para iniciar a trilha.');
            });
        } else {
          setMusicPlaying(true);
          setMusicNotice(null);
        }
      } catch {
        setMusicPlaying(false);
        setMusicNotice('Toque em "Tocar música" para iniciar a trilha.');
      }
    },
    [musicVolume]
  );

  const handleToggleMusic = useCallback(() => {
    const el = bgAudioRef.current;
    if (!el) return;
    playTactileSfx(soundEnabled, 'click');
    if (musicPlaying && !el.paused) {
      el.pause();
      setMusicPlaying(false);
      return;
    }
    playTrackByIndex(currentTrackIndex, false);
  }, [musicPlaying, currentTrackIndex, playTrackByIndex, soundEnabled]);

  const handleSelectTrack = useCallback(
    (idx: number) => {
      playTactileSfx(soundEnabled, 'click');
      setCurrentTrackIndex(idx);
      playTrackByIndex(idx, true);
    },
    [playTrackByIndex, soundEnabled]
  );

  const handleNextTrack = useCallback(() => {
    playTactileSfx(soundEnabled, 'click');
    const nextIdx = (currentTrackIndex + 1) % PLAYLIST_TRILHA.length;
    setCurrentTrackIndex(nextIdx);
    playTrackByIndex(nextIdx, true);
  }, [currentTrackIndex, playTrackByIndex, soundEnabled]);

  const handlePrevTrack = useCallback(() => {
    playTactileSfx(soundEnabled, 'click');
    const prevIdx = (currentTrackIndex - 1 + PLAYLIST_TRILHA.length) % PLAYLIST_TRILHA.length;
    setCurrentTrackIndex(prevIdx);
    playTrackByIndex(prevIdx, true);
  }, [currentTrackIndex, playTrackByIndex, soundEnabled]);

  const handleSeekMusic = useCallback((timeSec: number) => {
    const el = bgAudioRef.current;
    if (!el) return;
    const clamped = Math.max(0, Number.isFinite(timeSec) ? timeSec : 0);
    el.currentTime = clamped;
    setMusicCurrentTime(clamped);
  }, []);

  const handleChangeMusicVolume = useCallback((vol: number) => {
    const clamped = Math.min(1, Math.max(0, vol));
    setMusicVolume(clamped);
    if (bgAudioRef.current) {
      bgAudioRef.current.volume = clamped;
    }
  }, []);

  const loadDialectData = useCallback(async () => {
    setLoadingDialect(true);
    const res = await fetchDictionaryEntries();
    if (!res.error && res.data) {
      setDialectEntries(res.data);
      setErrorDialect(null);
    } else if (res.error) {
      setErrorDialect(res.error);
    }
    setLoadingDialect(false);
  }, []);

  const loadRecadosData = useCallback(async () => {
    setLoadingRecados(true);
    const res = await fetchRecadosArvore();
    if (!res.error && res.data) {
      if (res.data.length > 0) {
        setRecadosArvore(res.data as RecadoArvoreRecord[]);
        setUsingStarterRecados(false);
      } else {
        setRecadosArvore(STARTER_ARVORE_RECADOS);
        setUsingStarterRecados(true);
      }
      setErrorRecados(null);
    } else if (res.error) {
      setErrorRecados(res.error);
      setRecadosArvore((prev) => (prev.length > 0 ? prev : STARTER_ARVORE_RECADOS));
      setUsingStarterRecados(true);
    }
    setLoadingRecados(false);
  }, []);

  const loadRoteiroData = useCallback(async () => {
    setLoadingRoteiro(true);
    setLoadingMensagens(true);
    const res = await fetchMensagensBeatriz();
    if (!res.error && res.data) {
      setMensagens(res.data);
      const parsedRoteiro = res.data
        .map((row) => parseRoteiroFromMensagem(row))
        .filter((item): item is RoteiroItemRecord => item !== null);
      const parsedCoisas = res.data
        .map((row) => parseCoisaBoaFromMensagem(row))
        .filter((item): item is CoisaBoaRecord => item !== null);
      setRoteiroItens(parsedRoteiro);
      setCoisasBoas(parsedCoisas);
      setErrorRoteiro(null);
      setErrorCoisasBoas(null);
    } else if (res.error) {
      setErrorRoteiro(res.error);
    }
    setLoadingMensagens(false);
    setLoadingRoteiro(false);
  }, []);

  const loadCoisasBoasData = useCallback(async () => {
    setLoadingCoisasBoas(true);
    setLoadingMensagens(true);
    const res = await fetchMensagensBeatriz();
    if (!res.error && res.data) {
      setMensagens(res.data);
      const parsedCoisas = res.data
        .map((row) => parseCoisaBoaFromMensagem(row))
        .filter((item): item is CoisaBoaRecord => item !== null);
      const parsedRoteiro = res.data
        .map((row) => parseRoteiroFromMensagem(row))
        .filter((item): item is RoteiroItemRecord => item !== null);
      setCoisasBoas(parsedCoisas);
      setRoteiroItens(parsedRoteiro);
      setErrorCoisasBoas(null);
      setErrorRoteiro(null);
    } else if (res.error) {
      setErrorCoisasBoas(res.error);
    }
    setLoadingMensagens(false);
    setLoadingCoisasBoas(false);
  }, []);

  const loadAllSupabaseData = useCallback(async () => {
    setIsSyncing(true);
    setLoadingAcoes(true);
    setLoadingPromessas(true);
    setLoadingMensagens(true);
    setLoadingOfensiva(true);
    setLoadingDialect(true);
    setLoadingRecados(true);
    setLoadingRoteiro(true);
    setLoadingCoisasBoas(true);

    const [
      acoesRes,
      promessasRes,
      mensagensRes,
      ofensivaRes,
      dialectRes,
      recadosRes,
    ] = await Promise.all([
      fetchAcoesBeatriz(20),
      fetchPromessas(),
      fetchMensagensBeatriz(),
      fetchOfensivaFoguinho(),
      fetchDictionaryEntries(),
      fetchRecadosArvore(),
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
      const parsedRoteiro = mensagensRes.data
        .map((row) => parseRoteiroFromMensagem(row))
        .filter((item): item is RoteiroItemRecord => item !== null);
      const parsedCoisas = mensagensRes.data
        .map((row) => parseCoisaBoaFromMensagem(row))
        .filter((item): item is CoisaBoaRecord => item !== null);
      setRoteiroItens(parsedRoteiro);
      setCoisasBoas(parsedCoisas);
      setErrorRoteiro(null);
      setErrorCoisasBoas(null);
    } else if (mensagensRes.error) {
      setErrorRoteiro(mensagensRes.error);
      setErrorCoisasBoas(mensagensRes.error);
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

    if (!dialectRes.error && dialectRes.data) {
      setDialectEntries(dialectRes.data);
      setErrorDialect(null);
    } else if (dialectRes.error) {
      setErrorDialect(dialectRes.error);
    }

    if (!recadosRes.error && recadosRes.data) {
      if (recadosRes.data.length > 0) {
        setRecadosArvore(recadosRes.data as RecadoArvoreRecord[]);
        setUsingStarterRecados(false);
      } else {
        setRecadosArvore(STARTER_ARVORE_RECADOS);
        setUsingStarterRecados(true);
      }
      setErrorRecados(null);
    } else if (recadosRes.error) {
      setErrorRecados(recadosRes.error);
      setUsingStarterRecados(true);
    }

    setSyncOk(!anyError);
    setLoadingAcoes(false);
    setLoadingPromessas(false);
    setLoadingMensagens(false);
    setLoadingOfensiva(false);
    setLoadingDialect(false);
    setLoadingRecados(false);
    setLoadingRoteiro(false);
    setLoadingCoisasBoas(false);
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

      playTactileSfx(soundEnabled, 'click');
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
    // Defense-in-depth strict validation: never log or unlock unpermitted names
    const check = validateBeatrizAccess(nomeDigitado);
    if (!check.valid) {
      setAuthError(check.message);
      playTactileSfx(soundEnabled, 'denied');
      return;
    }

    const cleanTyped = nomeDigitado.trim();
    setIsUnlocking(true);
    setAuthError(null);

    // Start background MP3 synchronously inside the login submit gesture for mobile compatibility
    playTrackByIndex(currentTrackIndex, false);

    const res = await logAcaoBeatriz(
      cleanTyped,
      'login no portal',
      'Entrou no portal BiaOS v3.0'
    );

    const now = getBrasiliaDateParts();
    setUserName(cleanTyped);
    playTactileSfx(soundEnabled, 'unlock');

    if (res.data) {
      setAcoes([res.data]);
      setSyncOk(true);
    } else {
      setAcoes([
        {
          id: `local-${Date.now()}`,
          nome_digitado: cleanTyped,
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
    playTactileSfx(soundEnabled, 'click');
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
    playTactileSfx(soundEnabled, 'success');
    showToast(`Saudade (${val}%) registrada em Brasília!`);
  };

  const handleRedeemVale = async (codigo: string, titulo: string) => {
    const now = getBrasiliaDateParts();
    const stamped = `${now.day}/${now.month} ${String(now.hour).padStart(2, '0')}:${String(now.minute).padStart(2, '0')}`;
    setRedeemedVales((prev) => ({ ...prev, [codigo]: stamped }));
    playTactileSfx(soundEnabled, 'redeem');
    await handleLogAction('RESGATE_VALE', `Resgatou ${codigo}: ${titulo}`);
    showToast(`${codigo} resgatado com sucesso!`);
  };

  const handleSendEmergencyMessage = async (motivo: string) => {
    if (!userName) return;
    playTactileSfx(soundEnabled, 'alert');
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

    playTactileSfx(soundEnabled, 'redeem');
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
    playTactileSfx(soundEnabled, 'success');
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
    playTactileSfx(soundEnabled, 'redeem');
    await handleLogAction('nova promessa', `Adicionou promessa de ${autor}`);
    showToast('Plano guardado com carinho nos nossos sonhos!');
    return true;
  };

  const handleAddDialectEntry = async (
    term: string,
    meaning: string,
    addedBy: DialectAuthor
  ): Promise<boolean> => {
    const res = await createDictionaryEntry(term, meaning, addedBy);
    if (res.data) {
      setDialectEntries((prev) => mergeDialectEntries(prev, res.data!));
      setErrorDialect(null);
    } else {
      setDialectEntries((prev) =>
        mergeDialectEntries(prev, {
          id: `local-dialeto-${Date.now()}`,
          term,
          meaning,
          added_by: addedBy,
          created_at: getBrasiliaDateParts().isoTimestamp,
        })
      );
      if (res.error) setErrorDialect(res.error);
    }
    playTactileSfx(soundEnabled, 'redeem');
    void handleLogAction('nosso dialeto', `Adicionou "${term}" (${addedBy})`);
    showToast(`"${term}" guardado no Nosso Dialeto!`);
    return true;
  };

  /* ---- Handlers for Árvore de Recados ---- */
  const handleAddRecadoArvore = async (
    texto: string,
    autor: RecadoAutor,
    ornamentoIdx: number
  ): Promise<boolean> => {
    const res = await createRecadoArvore(texto, autor, ornamentoIdx);
    if (res.data) {
      const savedRow = res.data as RecadoArvoreRow;
      setRecadosArvore((prev) =>
        usingStarterRecados ? [savedRow] : [savedRow, ...prev]
      );
      setUsingStarterRecados(false);
      setErrorRecados(null);
    } else {
      const localItem: RecadoArvoreRecord = {
        id: `local-recado-${Date.now()}`,
        texto,
        autor,
        ornamento_idx: ornamentoIdx,
        lido: false,
        created_at: getBrasiliaDateParts().isoTimestamp,
      };
      setRecadosArvore((prev) => [localItem, ...prev]);
      if (res.error) setErrorRecados(res.error);
    }
    playTactileSfx(soundEnabled, 'redeem');
    showToast('Recado pendurado na árvore!');
    return true;
  };

  const handleMarkRecadoRead = async (recado: RecadoArvoreRecord) => {
    setRecadosArvore((prev) =>
      prev.map((item) =>
        String(item.id) === String(recado.id) ? { ...item, lido: true } : item
      )
    );
    const idStr = String(recado.id);
    if (recado.isStarter || idStr.startsWith('local-')) return;
    await markRecadoArvoreLido(recado.id, true);
  };

  /* ---- Handlers for Roteiro da Próxima Ida (via MensagensBeatriz) ---- */
  const handleAddRoteiro = async (
    titulo: string,
    categoria: RoteiroCategoria
  ): Promise<boolean> => {
    const contextTitle = formatRoteiroMensagemTitle(categoria);
    const bodyText = formatRoteiroMensagemBody(titulo, false);
    const sender = userName || 'Beatriz';
    const res = await createMensagemBeatriz(sender, contextTitle, bodyText);
    const now = getBrasiliaDateParts();

    if (res.data) {
      setMensagens((prev) => [res.data!, ...prev]);
      const parsed = parseRoteiroFromMensagem(res.data);
      if (parsed) {
        setRoteiroItens((prev) => [parsed, ...prev]);
      }
      setErrorRoteiro(null);
      setSyncOk(true);
    } else {
      const localId = `local-roteiro-${Date.now()}`;
      setRoteiroItens((prev) => [
        {
          id: localId,
          titulo,
          categoria,
          concluido: false,
          created_at: now.isoTimestamp,
        },
        ...prev,
      ]);
      if (res.error) {
        setErrorRoteiro(res.error);
        setSyncOk(false);
      }
    }
    playTactileSfx(soundEnabled, 'success');
    showToast('Ideia guardada no roteiro.');
    return true;
  };

  const handleToggleRoteiroDone = async (item: RoteiroItemRecord) => {
    const nextDone = !Boolean(item.concluido);
    const nextBody = formatRoteiroMensagemBody(item.titulo, nextDone);
    const nextTitle = formatRoteiroMensagemTitle(
      (item.categoria as RoteiroCategoria) ?? 'Momento'
    );
    setRoteiroItens((prev) =>
      prev.map((row) =>
        String(row.id) === String(item.id) ? { ...row, concluido: nextDone } : row
      )
    );
    setMensagens((prev) =>
      prev.map((row) =>
        String(row.id) === String(item.id)
          ? { ...row, titulo_ou_contexto: nextTitle, mensagem: nextBody }
          : row
      )
    );
    if (String(item.id).startsWith('local-')) return;
    const res = await updateMensagemBeatriz(item.id, {
      titulo_ou_contexto: nextTitle,
      mensagem: nextBody,
    });
    if (res.error) {
      setErrorRoteiro(res.error);
    } else {
      setErrorRoteiro(null);
    }
  };

  const handleEditRoteiro = async (
    item: RoteiroItemRecord,
    titulo: string,
    categoria: RoteiroCategoria
  ): Promise<boolean> => {
    const nextTitle = formatRoteiroMensagemTitle(categoria);
    const nextBody = formatRoteiroMensagemBody(titulo, Boolean(item.concluido));
    setRoteiroItens((prev) =>
      prev.map((row) =>
        String(row.id) === String(item.id) ? { ...row, titulo, categoria } : row
      )
    );
    setMensagens((prev) =>
      prev.map((row) =>
        String(row.id) === String(item.id)
          ? { ...row, titulo_ou_contexto: nextTitle, mensagem: nextBody }
          : row
      )
    );
    if (!String(item.id).startsWith('local-')) {
      const res = await updateMensagemBeatriz(item.id, {
        titulo_ou_contexto: nextTitle,
        mensagem: nextBody,
      });
      if (res.error) {
        setErrorRoteiro(res.error);
      } else {
        setErrorRoteiro(null);
      }
    }
    playTactileSfx(soundEnabled, 'click');
    showToast('Item atualizado.');
    return true;
  };

  const handleDeleteRoteiro = async (item: RoteiroItemRecord) => {
    setRoteiroItens((prev) => prev.filter((row) => String(row.id) !== String(item.id)));
    setMensagens((prev) => prev.filter((row) => String(row.id) !== String(item.id)));
    if (String(item.id).startsWith('local-')) return;
    const res = await deleteMensagemBeatriz(item.id);
    if (res.error) {
      setErrorRoteiro(res.error);
    } else {
      setErrorRoteiro(null);
    }
  };

  /* ---- Handlers for Caderno de Coisas Boas (via MensagensBeatriz) ---- */
  const handleAddCoisaBoa = async (
    texto: string,
    autor: RecadoAutor
  ): Promise<boolean> => {
    const contextTitle = formatCoisaBoaMensagemTitle(autor);
    const sender = autor === 'Enzo' ? 'Enzo' : userName || 'Beatriz';
    const res = await createMensagemBeatriz(sender, contextTitle, texto.trim());
    const now = getBrasiliaDateParts();

    if (res.data) {
      setMensagens((prev) => [res.data!, ...prev]);
      const parsed = parseCoisaBoaFromMensagem(res.data);
      if (parsed) {
        setCoisasBoas((prev) => [parsed, ...prev]);
      }
      setErrorCoisasBoas(null);
      setSyncOk(true);
    } else {
      const localItem: CoisaBoaRecord = {
        id: `local-boa-${Date.now()}`,
        texto,
        autor,
        created_at: now.isoTimestamp,
      };
      setCoisasBoas((prev) => [localItem, ...prev]);
      if (res.error) {
        setErrorCoisasBoas(res.error);
        setSyncOk(false);
      }
    }
    playTactileSfx(soundEnabled, 'redeem');
    showToast('Momento guardado nas mensagens da Bia.');
    return true;
  };

  const handleDeleteCoisaBoa = async (item: CoisaBoaRecord) => {
    setCoisasBoas((prev) => prev.filter((row) => String(row.id) !== String(item.id)));
    setMensagens((prev) => prev.filter((row) => String(row.id) !== String(item.id)));
    if (String(item.id).startsWith('local-')) return;
    const res = await deleteMensagemBeatriz(item.id);
    if (res.error) {
      setErrorCoisasBoas(res.error);
    } else {
      setErrorCoisasBoas(null);
    }
  };

  const handleCycleTheme = () => {
    playTactileSfx(soundEnabled, 'click');
    const next = getNextThemeOverride(themeOverride);
    setThemeOverride(next);
    const nextResolved = resolveThemeMode(new Date(), next);
    showToast(`Clima: ${getThemeOverrideLabel(next, nextResolved)}`);
  };

  const handleToggleLights = () => {
    playTactileSfx(soundEnabled, 'click');
    setLightsPaused((prev) => !prev);
  };

  const brasilia = getBrasiliaDateParts();
  const streak = computeStreakState(
    ofensiva?.dias_seguidos,
    ofensiva?.ultimo_dia_brasilia,
    brasilia.isoDate
  );

  const diaryMensagens = mensagens.filter(
    (m) => !isRoteiroMensagem(m) && !isCoisaBoaMensagem(m)
  );
  const planosPromessas = promessas.filter((p) => !isCoisaBoaPromessa(p));

  const showSection = (id: NavSectionId) => activeSection === 'todos' || activeSection === id;

  // Passive navigation: do not insert AcoesBeatriz on tab switches
  const handleSelectSection = (sec: NavSectionId) => {
    playTactileSfx(soundEnabled, 'click');
    setActiveSection(sec);
  };

  const handleOpenStudioFromBar = () => {
    playTactileSfx(soundEnabled, 'click');
    if (activeSection !== 'todos' && activeSection !== 'musica') {
      setActiveSection('musica');
      return;
    }
    const target = document.getElementById('sec-musica');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      setActiveSection('musica');
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      {/* Persistent single <audio> element mounted across login & tab switches */}
      <audio
        ref={bgAudioRef}
        src={PLAYLIST_TRILHA[0]?.src ?? undefined}
        preload="metadata"
        onTimeUpdate={(e) => setMusicCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setMusicDuration(e.currentTarget.duration || 0)}
        onDurationChange={(e) => setMusicDuration(e.currentTarget.duration || 0)}
        onEnded={() => {
          const nextIdx = (currentTrackIndex + 1) % PLAYLIST_TRILHA.length;
          setCurrentTrackIndex(nextIdx);
          playTrackByIndex(nextIdx, true);
        }}
        onPause={() => setMusicPlaying(false)}
        onPlay={() => setMusicPlaying(true)}
        className="hidden"
      />

      {!userName ? (
        <AuthTerminal
          onUnlock={handleUnlock}
          isSubmitting={isUnlocking}
          authError={authError}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((s) => !s)}
          resolvedTheme={resolvedTheme}
          onCycleTheme={handleCycleTheme}
        />
      ) : (
        <motion.div
          key="portal-screen"
          data-theme={resolvedTheme}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          className="bia-page-shell relative min-h-screen bg-[#0b0d1b] text-slate-100 flex flex-col overflow-x-clip"
        >
            {/* Fixed viewport-sized dusk / intimate Christmas backdrop */}
            <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 bia-terminal-grid overflow-hidden">
              <div
                className="bia-ambient-drift absolute -top-32 left-[8%] w-[26rem] h-[26rem] rounded-full"
                style={{
                  background:
                    resolvedTheme === 'christmas'
                      ? 'radial-gradient(circle, rgba(212,158,76,0.10) 0%, transparent 70%)'
                      : 'radial-gradient(circle, rgba(192,38,211,0.13) 0%, transparent 70%)',
                }}
              />
              <div
                className="bia-ambient-drift-reverse absolute top-[45%] -right-24 w-[24rem] h-[24rem] rounded-full"
                style={{
                  background:
                    resolvedTheme === 'christmas'
                      ? 'radial-gradient(circle, rgba(125,35,52,0.14) 0%, transparent 70%)'
                      : 'radial-gradient(circle, rgba(245,158,11,0.09) 0%, transparent 70%)',
                }}
              />
            </div>

            <TopBar
              activeSection={activeSection}
              onSelectSection={handleSelectSection}
              syncOk={syncOk}
              isSyncing={isSyncing}
              soundEnabled={soundEnabled}
              onToggleSound={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) playTactileSfx(true, 'click');
              }}
              compactMode={compactMode}
              onToggleCompact={() => {
                playTactileSfx(soundEnabled, 'click');
                setCompactMode((c) => !c);
              }}
              onLockSession={handleLockSession}
              resolvedTheme={resolvedTheme}
              themeOverride={themeOverride}
              onCycleTheme={handleCycleTheme}
              lightsPaused={lightsPaused}
              onToggleLights={handleToggleLights}
            />

            <MobileSectionNav
              activeSection={activeSection}
              onSelectSection={handleSelectSection}
            />

            <ChristmasAtmosphere
              active={resolvedTheme === 'christmas'}
              lightsPaused={lightsPaused}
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
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="bia-toast fixed bottom-4 right-3 left-3 sm:left-auto sm:right-4 z-50 px-4 py-2.5 rounded-xl bg-[#101329]/95 border border-fuchsia-300/35 text-xs font-medium text-rose-100 shadow-[0_12px_28px_-10px_rgba(192,38,211,0.35)] text-center sm:text-left"
                >
                  {toastNotice}
                </motion.div>
              )}
            </AnimatePresence>

            <main className="relative flex-1 w-full max-w-5xl mx-auto px-3.5 sm:px-6 py-7 sm:py-11 space-y-9 sm:space-y-12">
              <MusicPlayerBar
                currentTrackIndex={currentTrackIndex}
                isPlaying={musicPlaying}
                currentTime={musicCurrentTime}
                duration={musicDuration}
                volume={musicVolume}
                playbackNotice={musicNotice}
                onTogglePlay={handleToggleMusic}
                onSelectTrack={handleSelectTrack}
                onNextTrack={handleNextTrack}
                onChangeVolume={handleChangeMusicVolume}
                onOpenStudio={handleOpenStudioFromBar}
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
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-9 sm:space-y-12"
                >
                  {showSection('arvore') && (
                    <ArvoreDeRecados
                      recados={recadosArvore}
                      loading={loadingRecados}
                      error={errorRecados}
                      isUsingStarterFallback={usingStarterRecados}
                      lightsPaused={lightsPaused}
                      tiltDisabled={lightsPaused}
                      onRefresh={loadRecadosData}
                      onAddRecado={handleAddRecadoArvore}
                      onMarkRead={handleMarkRecadoRead}
                      onClickSound={() => playTactileSfx(soundEnabled, 'click')}
                      onRevealSound={() => playTactileSfx(soundEnabled, 'redeem')}
                    />
                  )}

                  {activeSection === 'todos' && (
                    <Cronometro2035
                      tiltDisabled={lightsPaused}
                      onClickSound={() => playTactileSfx(soundEnabled, 'click')}
                    />
                  )}

                  {showSection('roteiro') && (
                    <RoteiroProximaIda
                      itens={roteiroItens}
                      loading={loadingRoteiro}
                      error={errorRoteiro}
                      tiltDisabled={lightsPaused}
                      onRefresh={loadRoteiroData}
                      onAdd={handleAddRoteiro}
                      onToggleDone={handleToggleRoteiroDone}
                      onEdit={handleEditRoteiro}
                      onRemove={handleDeleteRoteiro}
                      onClickSound={() => playTactileSfx(soundEnabled, 'click')}
                      onRevealSound={() => playTactileSfx(soundEnabled, 'redeem')}
                    />
                  )}

                  {showSection('caderno') && (
                    <CadernoCoisasBoas
                      registros={coisasBoas}
                      loading={loadingCoisasBoas}
                      error={errorCoisasBoas}
                      tiltDisabled={lightsPaused}
                      onRefresh={loadCoisasBoasData}
                      onAdd={handleAddCoisaBoa}
                      onRemove={handleDeleteCoisaBoa}
                      onClickSound={() => playTactileSfx(soundEnabled, 'click')}
                      onRevealSound={() => playTactileSfx(soundEnabled, 'redeem')}
                    />
                  )}

                  {showSection('musica') && (
                    <MusicShowcase
                      currentTrackIndex={currentTrackIndex}
                      isPlaying={musicPlaying}
                      currentTime={musicCurrentTime}
                      duration={musicDuration}
                      volume={musicVolume}
                      playbackNotice={musicNotice}
                      soundEnabled={soundEnabled}
                      onTogglePlay={handleToggleMusic}
                      onSelectTrack={handleSelectTrack}
                      onNextTrack={handleNextTrack}
                      onPrevTrack={handlePrevTrack}
                      onSeek={handleSeekMusic}
                      onChangeVolume={handleChangeMusicVolume}
                      onToggleSound={() => setSoundEnabled((s) => !s)}
                      onSendMessage={handleSendMessage}
                    />
                  )}

                  {showSection('dashboard') && (
                    <>
                      <DashboardSection
                        userName={userName}
                        streakDays={streak.currentDays}
                        messagesCount={diaryMensagens.length}
                        promisesCount={planosPromessas.length}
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
                      onClickSound={() => playTactileSfx(soundEnabled, 'click')}
                      onRevealSound={() => playTactileSfx(soundEnabled, 'redeem')}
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
                      mensagens={diaryMensagens}
                      loadingMensagens={loadingMensagens}
                      onSendMessage={handleSendMessage}
                      onLogAction={handleLogAction}
                      onRedeemSound={() => playTactileSfx(soundEnabled, 'redeem')}
                      compactMode={compactMode}
                    />
                  )}

                  {showSection('foto') && (
                    <>
                      <NossaFotoOficial onLogPhotoOpen={async () => {}} />
                      <VersiculoDestaque />
                    </>
                  )}

                  {showSection('dialeto') && (
                    <NossoDialetoBook
                      entries={dialectEntries}
                      loading={loadingDialect}
                      error={errorDialect}
                      onRefresh={loadDialectData}
                      onAddEntry={handleAddDialectEntry}
                      onClickSound={() => playTactileSfx(soundEnabled, 'click')}
                    />
                  )}

                  {showSection('historia') && (
                    <>
                      <NossosMomentosSection
                        onRevealMomentSound={() => playTactileSfx(soundEnabled, 'redeem')}
                        onClickSound={() => playTactileSfx(soundEnabled, 'click')}
                      />

                      <StoryAndPlans
                        userName={userName}
                        promessas={planosPromessas}
                        loadingPromessas={loadingPromessas}
                        onAddPromessa={handleAddPromessa}
                      />
                    </>
                  )}

                  {showSection('extras') && (
                    <ExtrasSection
                      onLogAction={handleLogAction}
                      onCollectSound={() => playTactileSfx(soundEnabled, 'collect')}
                      onRedeemSound={() => playTactileSfx(soundEnabled, 'redeem')}
                      onClickSound={() => playTactileSfx(soundEnabled, 'click')}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </main>

            <footer className="bia-footer-bar relative z-10 border-t border-fuchsia-200/10 bg-[#090c1a]/85 py-7 px-4 sm:px-6 text-center text-xs text-indigo-200/75">
              BiaOS v3.0 · Edição Beatriz · Feito com carinho pelo Enzo · Horário de Brasília (-03:00)
            </footer>
        </motion.div>
      )}
    </MotionConfig>
  );
}
