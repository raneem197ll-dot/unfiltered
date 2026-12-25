# Memory engine
| State | Evidence required |
|---|---|
| Exposed | seen |
| Recalled | produced at least 1 hour after last seen |
| Used | used in her own sentence |
| Transferred | unprompted use, seen in 2+ contexts |
| Automated | unprompted on 3 different days, 2+ contexts |
| Retained | successful recall 14+ days after the previous one |

Recognized and Understood are defined but no v0.1 activity produces them for single expressions.
Echoing right after hearing never counts. Each item has its own interval and ease (grows on success, shrinks on a miss; a miss returns in 4 hours).
Evidence from speech is transcript-based, so treat it as medium quality. Per-item confidence scoring is not built yet.

## v0.4
Review ladder: same day, then 1, 3, 5, 7, 14, 30, 60, 90 days. A miss returns to the start. Items without a definition are not quizzed.
