# Final specification: honest status (v0.7)

Done = built and tested here. Partial = works with the stated limit. Not = not built.
Nothing has been tested on a real iPhone or deployed yet.

| § | Area | Status | Note |
|---|---|---|---|
| 5-7, 17 | Baseline and diagnostics | Partial | 12 areas counted from real attempts, otherwise "Not assessed". No single guided test |
| 10-16 | Six agents | Partial | Rules in code plus separate prompts. Not six AI processes |
| 18-19 | 16-week curriculum, allocation | Done | 640 targets; about 50/25/15/10, adjustable in code |
| 20 | Organic vocabulary discovery | Done | Checked against her own typed words; meaning comes from the AI |
| 21, 29 | Language memory, word families | Partial | Inflections merged. Separate senses and derived families are not modelled |
| 22-25 | Never Lost, tap to understand, Arabic | Done | |
| 26-28, 30-31 | Repetition, mastery, errors, grammar | Partial | Grammar detection is pattern matching |
| 32-33 | Expression diversity, personality transfer | Done | |
| 34-35, 37-39 | Reading, sounds, listening, echo, write to speak | Partial | No acoustic pronunciation score without an Azure key |
| 36 | Serialized stories | Done | Five series, AI written |
| 40-41 | Characters and continuity | Done | Clearly labelled AI |
| 42 | Voice calls | Partial | Turn based. No live interruption |
| 43 | Notifications | Built, unverified | One a day at a chosen Riyadh hour; needs deployment |
| 45 | Spotify | Built, unverified | Needs Premium and her own client ID. Data never sent to AI |
| 46-47 | Discovery, academic | Partial | PDF questions use about the first 3,500 characters |
| 48-49, 51-52 | Daily plan, moods, learning debt, fading | Partial | Assistance is recorded as prompted or unprompted only |
| 50, 54-57 | Learning DNA, anti-illusion, dashboard, time machine | Done | Says "not enough data" until there is |
| 53 | Black Box weekly | Partial | Writing exam only is scored; authentic audio is self-reported |
| 58 | Streak, XP, milestones | Done | Kept apart from proficiency |
| 60-61 | Architecture, data model | Partial | IndexedDB on device; D1 holds backup, usage, push |
| 62-63 | Cost, privacy | Partial | Daily caps and one access code. No account recovery |
| 64 | 20-expression pilot, delayed retention | Not | Needs weeks of real use |
| 67 | iPhone test | Not | |

## Acceptance tests
| Test | Status |
|---|---|
| A ask during a call | Built; real model reply not verified |
| B new outside word | Unit and browser tested with a stubbed AI |
| C error or transcription | Partial: transcript results are labelled, not classified |
| D, E, F, P | Unit tested in the memory engine |
| G, H, I | Rules built (first reads only, transfer gap, stagnation); not exercised with long real data |
| J skipped days | Unit tested: new targets shrink |
| K provider down | Device voice, reading and memory keep working |
| L delete | Built |
| M hostile document | Material is framed as data; not adversarially tested |
| N, R | No level is awarded; limits are shown |
| O new grammar | Recorded as "possible use" |
| Q cross-modal repetition | Built into chat, call and series prompts; naturalness not verified |

## Integration round (v0.8)
| # | Improvement | Status | Note |
|---|---|---|---|
| 1 | Missing English detector | Partial | Pattern-based guesses (Arabic, searching for a word, unfinished, very simple). She confirms before anything is learned. Cannot hear hesitation or detect avoidance |
| 2 | Cross-world recycling | Done | Chat, call, series, listening, gym. Hearing counts as exposure only |
| 3 | Conversation replay | Done | From "My feedback" corrections; returns on the review ladder |
| 4 | Cumulative curriculum | Done | A quarter of new slots revisit older words, half when recall is under 70% |
| 5 | Generalization | Partial | Five speaking styles added gradually. No accents or speed control in chat; real speakers only through self-reported videos |
| 6 | Real-life missions | Done | Weekly; cannot verify the outside source |
| 7 | Language genome | Done | 11 dimensions; pronunciation stays empty |
| 8 | Curriculum guardian | Done | Rules, with corrective actions. It advises and does not lock features |
| 9 | Versioned curriculum | Done | v1.0, stable ids, fingerprint test, changelog. No prerequisites defined |
| 10 | After week 16 | Done | Phase 2 built from unused and forgotten words; no new vocabulary is invented |
| 11 | Vocabulary bank | Done | 640 slots, 636 unique, meaning and register for all. AI-reviewed, not teacher-reviewed |
| 12 | Learn from outside | Partial | From what she types, says or submits. External accounts are not watched |

## Re-check of the earlier prompts (v0.9)
Added: 7-step diagnostic week, pause optional helpers, "explain another way", slower audio, "repeat it to me", fewer new words when she keeps getting lost.

Still not built:
- Live interruptible voice calls (turn based only)
- Acoustic pronunciation score (needs a paid or keyed service; not enabled)
- Event queue with retries, token budgets and execution logs (daily caps only)
- Six or ten separate AI agents (rules in code plus prompts)
- Reading YouTube, Reddit or music inside the app (links and self-report only)
- Controlled accents for listening
- Teacher review of the curriculum meanings
