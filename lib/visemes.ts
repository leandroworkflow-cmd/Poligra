// Formatos de boca (visemas) usados pelo avatar.
export type Viseme = "rest" | "closed" | "open" | "wide" | "round";

const CLOSED = "mbp";
const OPEN = "aáàâãä";
const WIDE = "eéèêëiíìîï";
const ROUND = "oóòôõöuúùûüw";

const ALL: Viseme[] = ["open", "wide", "round", "closed"];

/**
 * Converte uma letra no formato de boca correspondente.
 * Retorna null para espaços (não consomem um "tempo" de fala).
 * Para alfabetos sem correspondência direta (japonês, coreano, chinês),
 * alterna os formatos de forma determinística.
 */
export function charToViseme(ch: string): Viseme | null {
  if (!ch || /\s/.test(ch)) return null;
  if (/[.,!?;:…。、！？]/.test(ch)) return "rest";
  const c = ch.toLowerCase();
  if (CLOSED.includes(c)) return "closed";
  if (OPEN.includes(c)) return "open";
  if (WIDE.includes(c)) return "wide";
  if (ROUND.includes(c)) return "round";
  if (/[a-zà-ÿ]/.test(c)) return "wide"; // consoantes: boca entreaberta
  return ALL[c.charCodeAt(0) % ALL.length];
}
