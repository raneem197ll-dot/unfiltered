export interface Gap { id: number; said: string; kind: string; meant?: string; status: 'open' | 'done' | 'dismissed' }
const RULES: [string, RegExp][] = [
  ['Switched to Arabic', /[\u0600-\u06FF]{2,}/],
  ['Looking for a word', /\b(how (do|can) (i|you) say|what('s| is) the word|(i don'?t|idk|i do not) know how to (say|explain)|how to say)\b/i],
  ['Talking around it', /\b(that thing (that|when|where)|something like that but|you know,? the thing)\b/i],
  ['Unfinished thought', /(\.\.\.|…|\b(and|but|because|the|to|my|like a))\s*$/i],
  ['Very simple wording', /\bvery (good|bad|big|small|nice|happy|sad|tired|funny|hard)\b/i],
]
/** A possible gap only. Nothing becomes a learning target until she says what she meant. */
export const detectGap = (text: string) => RULES.find(([, re]) => re.test(text.trim().replace(/’/g, "'")))?.[0]
