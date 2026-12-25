import { getCode } from './api'
const post = async (path: string, body?: unknown) => {
  const res = await fetch(`/api/push/${path}`, { method: body ? 'POST' : 'GET', body: body ? JSON.stringify(body) : undefined, headers: { Authorization: `Bearer ${getCode()}` } })
  if (!res.ok) throw new Error(res.status === 401 ? 'Add your access code first.' : 'Notifications aren’t available on this copy.')
  return res.json() as Promise<any>
}
export const pushSupport = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
const current = async () => (await navigator.serviceWorker.ready).pushManager.getSubscription()
export async function enablePush(hour: number) {
  if (!pushSupport()) throw new Error('On iPhone, first add the app to your Home Screen (Share, then Add to Home Screen) and open it from there.')
  if ((await Notification.requestPermission()) !== 'granted') throw new Error('Notifications are blocked for this app in Settings.')
  const { key } = await post('key')
  const raw = Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
  const sub = (await current()) ?? (await (await navigator.serviceWorker.ready).pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw }))
  await post('subscribe', { endpoint: sub.endpoint, hour })
}
export async function testPush() {
  const sub = await current()
  if (!sub) throw new Error('Turn notifications on first.')
  if (!(await post('test', { endpoint: sub.endpoint })).ok) throw new Error('The push service refused it.')
}
export async function disablePush() {
  const sub = await current()
  if (!sub) return
  await post('remove', { endpoint: sub.endpoint }); await sub.unsubscribe()
}
