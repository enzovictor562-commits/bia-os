import { playTactileSfx, type TactileSoundTone } from './soundEffects';

export type SoundTone = TactileSoundTone;

export function playTerminalSound(enabled: boolean, tone: SoundTone = 'click'): void {
  playTactileSfx(enabled, tone);
}
