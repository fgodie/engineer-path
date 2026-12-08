// Teaching aids added to every lesson: an everyday analogy, key terms,
// common beginner mistakes and extra knowledge-check questions.
export type Bi = { en: string; zh: string };
export type Term = { term: Bi; def: Bi };
export type Mistake = { myth: Bi; fact: Bi };
export type ExtraQuestion = { question: Bi; options: Bi[]; correct: number; explanation: Bi };
export type Teaching = { analogy: Bi; terms: Term[]; mistakes: Mistake[]; quiz: ExtraQuestion[] };

export const b = (en: string, zh: string): Bi => ({ en, zh });
export const T = (enTerm: string, zhTerm: string, en: string, zh: string): Term => ({ term: b(enTerm, zhTerm), def: b(en, zh) });
export const M = (enMyth: string, zhMyth: string, enFact: string, zhFact: string): Mistake => ({ myth: b(enMyth, zhMyth), fact: b(enFact, zhFact) });
export const Q = (en: string, zh: string, options: [string, string][], correct: number, enWhy: string, zhWhy: string): ExtraQuestion =>
  ({ question: b(en, zh), options: options.map(([oen, ozh]) => b(oen, ozh)), correct, explanation: b(enWhy, zhWhy) });
