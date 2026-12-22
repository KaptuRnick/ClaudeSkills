// Teksty UI: zawsze przez t('klucz'), słowniki w js/teksty/.
import { PL } from './teksty/pl.js';

export function t(klucz) {
  return PL[klucz] ?? `[${klucz}]`;
}
