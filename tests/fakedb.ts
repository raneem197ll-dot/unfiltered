/** A tiny in-memory stand-in for the parts of D1 the worker uses. */
export function fakeDB() {
  const usage = new Map<string, number>()
  const rows: Record<string, { payload: string; updated_at: number } | undefined> = {}
  const db = {
    usage, rows,
    prepare: (sql: string) => ({
      bind: (...a: any[]) => ({
        first: async () => {
          const key = `${a[0]}|${a[1]}`
          if (sql.startsWith('INSERT INTO usage_daily')) { const n = sql.includes('count+1') ? 1 : a[2]; usage.set(key, (usage.get(key) ?? 0) + n); return { count: usage.get(key) } }
          if (sql.includes('FROM usage_daily')) return usage.has(key) ? { count: usage.get(key) } : null
          if (sql.includes('FROM backups_prev')) return rows.prev ?? null
          if (sql.includes('FROM backups')) return rows.now ?? null
          return null
        },
        run: async () => {
          let changes = 0
          if (sql.startsWith('INSERT OR REPLACE INTO backups_prev')) { if (rows.now?.updated_at === a[1]) { rows.prev = rows.now; changes = 1 } }
          else if (sql.startsWith('UPDATE backups')) { if (rows.now?.updated_at === a[3]) { rows.now = { payload: a[1], updated_at: a[2] }; changes = 1 } }
          else if (sql.startsWith('INSERT INTO backups(')) { if (!rows.now) { rows.now = { payload: a[1], updated_at: a[2] }; changes = 1 } }
          else if (sql.startsWith('DELETE FROM backups_prev')) delete rows.prev
          else if (sql.startsWith('DELETE FROM backups')) delete rows.now
          return { meta: { changes } }
        },
      }),
    }),
  }
  return db
}
