# Architecture
| Layer | Where |
|---|---|
| Experience | React, TypeScript, Tailwind, GSAP + Three.js intro (lazy, skippable) |
| Language intelligence | worker/index.ts (chat, naturalize, transcribe, assess), src/lib/align.ts |
| Memory | src/lib/memory.ts, IndexedDB (source of truth) |
| Cloud | D1: manual backup and daily usage caps |

## Decisions (ADR)
1. **Local-first.** Works offline and in Free Mode. Cost: sync is manual backup/restore.
2. **One Cloudflare account** for hosting, LLM, speech-to-text, D1. No third-party API keys needed.
3. **No Web Speech recognition.** Unreliable on iOS; we record with MediaRecorder, convert to 16 kHz WAV, transcribe with Whisper on the server.
4. **Pronunciation scoring is an optional provider** (Azure). Without it, no score is shown.
5. **Single-user access code.** Simple; use a long random value. There is no login-attempt limiting.
6. **Device voice for playback.** Free and offline; quality varies by device.

To swap a provider, change the matching route in worker/index.ts; the client contract stays.

## Security and privacy
Secrets server-side; audio size limit; fail-closed usage caps; explicit mic consent; export and delete. Only v0.1 tables `backups` and `usage_daily` are written; other tables in the migration are design for later phases.
