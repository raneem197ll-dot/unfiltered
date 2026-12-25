# Test report, v0.1
**Passed:** 12 unit tests (memory rules, transcript alignment, WAV, worker auth/caps/no-score); TypeScript build; Chromium run at phone size with a fake microphone and a mocked API (record, report, Echo recall, chat, persistence, export, no horizontal overflow at 320-1280 px, offline reload, no console errors).

**Not tested:** real iPhone/iPad/Safari/installed PWA; real Workers AI, D1 or Azure calls; Android; accessibility audit; performance; security review.
v0.2 (colors, Sound Lab, Decoder): unit tests and build pass; preview build smoke-tested in Chromium (voice audio itself not verified).
v0.3 (avatars, 6 characters, GC): unit tests and build pass; preview tested in Chromium with a stand-in AI. Real AI replies and real microphone in the preview are not verified.
