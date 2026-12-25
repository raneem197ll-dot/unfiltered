import type { Go } from '../App'
export interface Chaos { kind: string; title: string; say?: [string, string]; call?: string; go?: [Parameters<Go>[0], string?] }
/** Hand-written openers. Every one leads to something that really works. */
export const CHAOS: Chaos[] = [
  { kind: 'Fictional chaos', title: 'Jade is hiding in a bathroom', say: ['jade', 'Okay don’t panic. I’m hiding in a bathroom at a party because I just waved back at someone who was NOT waving at me. What do I do now?'] },
  { kind: 'Fictional chaos', title: 'Casey adopted something', say: ['casey', 'So I went out to grab a bite and came home with a very judgmental cat. Help me name him. He hates everything.'] },
  { kind: 'Unexpected call', title: 'Jade needs you. Now.', call: 'jade' },
  { kind: 'Unexpected call', title: 'Sam found something', call: 'sam' },
  { kind: 'Unexpected call', title: 'Casey wants your opinion', call: 'casey' },
  { kind: 'Roast challenge', title: 'Roast Alex’s invention', say: ['alex', 'I built a chair that reminds you to stand up. By ejecting you. Be honest. Actually no, be gentle. Actually no, roast me.'] },
  { kind: 'Roast challenge', title: 'Defend your taste', say: ['jade', 'Be so for real. What’s a song you love that you would NEVER admit to in public?'] },
  { kind: 'Hot take', title: 'Ryan has a terrible opinion', say: ['ryan', 'Hot take: group projects are good for you. I’ll wait while you get angry. Then tell me why I’m wrong.'] },
  { kind: 'Hot take', title: 'Breakfast is a scam?', say: ['ryan', 'Breakfast is just dessert with better marketing. Pancakes? Cake. Muffins? Cake. Change my mind.'] },
  { kind: 'Weird science', title: 'Octopuses and arms', say: ['sam', 'Most of an octopus’s neurons are in its arms, not its head. So does each arm sort of… think? What would you do with eight opinions?'] },
  { kind: 'Weird science', title: 'A day longer than a year', say: ['sam', 'On Venus, one spin takes longer than one trip around the Sun. So a day is longer than a year. How would you plan your birthday there?'] },
  { kind: 'Strange question', title: 'One rule for the internet', say: ['alex', 'You can add exactly one rule to the whole internet and it works instantly. What is it, and what breaks?'] },
  { kind: 'Strange question', title: 'Your villain origin', say: ['casey', 'Question. What tiny, stupid thing would start your villain era? Mine is people who say “quick question” and take an hour.'] },
  { kind: 'Money drama', title: 'Morgan smells a problem', say: ['morgan', 'A café made great profit this month and still can’t pay rent. It happens more than you’d think. Any guess how?'] },
  { kind: 'Mini-game', title: 'Sound Duel', go: ['sounds'] },
  { kind: 'Mini-game', title: 'Word Rescue', go: ['games', 'rescue'] },
  { kind: 'Mini-game', title: 'Sentence Remix', go: ['games', 'remix'] },
  { kind: 'Listening challenge', title: 'Catch the joke on air', go: ['listen'] },
  { kind: 'Story', title: 'Something is wrong in the lab', go: ['read'] },
  { kind: 'Creative mission', title: 'Write it, then say it', go: ['write'] },
  { kind: 'Side quest', title: 'Go find something real', go: ['discover'] },
  { kind: 'Debate', title: 'Debate Arena', go: ['gym', 'Debate'] },
]
/** Never one of the last eight, and a different kind from the previous one. */
export function pick(recent: string[], rnd = Math.random): Chaos {
  const last = CHAOS.find(c => c.title === recent.at(-1))?.kind
  const pool = CHAOS.filter(c => !recent.slice(-8).includes(c.title) && c.kind !== last)
  return pool[Math.floor(rnd() * pool.length)]
}
