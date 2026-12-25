# Independent audit — 53-section brief (2026-12-25)
Branch: `dev/audit-p0`. `main` and GitHub Pages are unchanged.

Status key: V implemented and verified (automated or local run) · U implemented, unverified · P partial · M missing · F was incorrect, fixed here · I needs improvement

| § | Topic | Status | Note / code |
|---|---|---|---|
|01|Self-audit|V|this file|
|02|Vision, single user|V|no sign-up, no billing|
|03|Skill profile with confidence|P|`insights.ts`, `stats.ts`; not 21 independent skills|
|04|Adaptive difficulty|P, F|level was fixed; now 3 evidence-based steps (`level.ts`): length and style only, not speech speed or per-skill|
|05|Curriculum, 640 items|V / P|bank intact; meanings not human-reviewed|
|06|Curriculum after week 16|P|rebuilds from backlog; generates no new items|
|07|Organic discovery|P|`discovery.ts`; no correct/incorrect usage judgement per use|
|08|Semantic graph, senses|M||
|09|Memory engine|F|exposure places no longer count as transfer; echo counts as prompted|
|10|Invisible learning loop|P|targets are injected; no central sequencing|
|11|Predictive English|M||
|12|Silent weakness detector|I|`gaps.ts` is five regex rules|
|13|Grammar activation|I|`grammarIn` is regex; marked as possible only|
|14|Personality transfer|M|free-text "about me" only|
|15|Reading Beast|P|cold read, compare, decode; no transfer test of patterns|
|16|Sound DNA|P|minimal pairs; no cause isolation|
|17|Voice calls|P, U|turn-based; no voice notes, resume, or barge-in|
|18|Never lost|U|prompt-level|
|19|Living social world|P|no shared storyline engine|
|20|Proactive messages|M / U|five fixed push lines; no quiet-hour settings beyond 9am–10pm|
|21|Multi-agent|I|`agents.ts` is rules, not agents|
|22|Orchestration|M|no event queue or decision log|
|23|Learning DNA|M||
|24|Anti-illusion|P, F|coverage now separate from independent use|
|25|Black Box challenge|P|Examiner exists; not weekly, not multi-skill|
|26|Real-world transfer|P|self-report only|
|27|Infinite library|P|series; no retelling tests|
|28|Accounting immersion|P, F|questions now draw on the whole file by section; no page citations|
|29|Voice Time Machine|P|no difficulty matching|
|30-31|Creative direction, identity|I|**conflicts with the latest verbal choices (soft pastel, no cartoon). Owner decision needed**|
|32|Living home|P||
|33|Character art|M|brief forbids monograms; current build uses them by owner request|
|34-35|Motion, learning graphics|P / M|no touchable grammar/phonics graphics|
|36|Memory Galaxy V2|P|no families or collocation links|
|37|Games|P|Story Detective, Escape Room, Context Switch, Vocabulary Infection missing|
|38|Chaos engine|I|22 written entries, no generation|
|39|Mood modes|P||
|40|Music and listening|P|no looping, bookmarks, accents|
|41|Daily balance|P|shares not matched to 25/25/20/10/10/10|
|42|Evolution, Wrapped|P, U||
|43|Resource budget|F|old per-route caps added up to more than the free 10,000 neurons; one shared limit of 9,500 now|
|44|Security|F|site was served without a code; now login, signed cookie, lockout after 20|
|45|Backend reliability|F / P|versioned backup with merge and previous copy; no schema migrations or retries|
|46|Mobile performance|M / U|no quality levels or route splitting; not tested on a real iPhone|
|47|Real testing|P|see below|
|48|Acceptance A–R|P|automated: B, C, H, K, L, O, P, Q. Others not automated|
|49-50|Phases, branch safety|V|P0 on a separate branch|
|51|Research sources|M|only Cloudflare pricing checked|
|52-53|Review, deliverables|P|this pass covers P0|

## Tests
- Automated (mocked AI and database): 52 passing.
- Real, local: Worker + local D1: login page, session cookie, versioned backup, conflict, previous copy, lockout, in-browser sync.
- **Not tested:** real AI replies, transcription, voice, push delivery, iPhone/Safari, a Cloudflare deployment.

## Free-tier budget (published rates)
Chat (llama 3.3 70b): about 80–110 neurons a turn at worst. Natural voice (aura-1): about 1.36 per character, so a 150-character line is about 200. Spoken replies drain the day far faster than text; when the allowance ends the device voice takes over.

## Security findings
- The repository is **public**, so code, first name and study level are readable by anyone. The login protects the deployed site, not the repository.
- The GitHub Pages copy is public by nature and cannot run the login.
- Without `APP_CODE` the site now refuses to open.

## Rollback
`main` is untouched. To drop this work: delete `dev/audit-p0`.
