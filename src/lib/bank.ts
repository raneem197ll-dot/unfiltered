import { WEEKS } from './curriculum'
import { GLOSS, REGISTER } from './glossary'
import { normalize } from './memory'

/** Bump this and add a line to CURRICULUM_CHANGELOG.md whenever the bank changes. */
export const VERSION = '1.0'
export interface Objective { id: string; text: string; meaning: string; register: string; week: number; day: number }
const pad = (n: number) => String(n).padStart(2, '0')
export const OBJECTIVES: Objective[] = WEEKS.flatMap((w, i) => w.days.flatMap((words, j) => {
  const gloss = GLOSS[i * 5 + j].split('|')
  return words.map((text, k) => {
    const [, meaning, mark = ''] = gloss[k].match(/^(.*?)(?:\*([csf]))?$/)!
    return { id: `w${pad(i + 1)}d${j + 1}n${k + 1}`, text, meaning, register: REGISTER[mark as keyof typeof REGISTER], week: i + 1, day: j + 1 }
  })
}))
const BY_TEXT = new Map<string, Objective>()
for (const o of OBJECTIVES) if (!BY_TEXT.has(normalize(o.text))) BY_TEXT.set(normalize(o.text), o)
export const lookup = (text: string) => BY_TEXT.get(normalize(text))
/** Fingerprint of ids and wording, so a silent change fails the tests. */
export function fingerprint() {
  let h = 2166136261
  for (const o of OBJECTIVES) for (const c of `${o.id}:${o.text};`) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return (h >>> 0).toString(16)
}
