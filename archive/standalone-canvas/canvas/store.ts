import { type Project } from './model'
const db = new Promise<IDBDatabase>((resolve, reject) => {
  const req = indexedDB.open('stak-visual', 1)
  req.onupgradeneeded = () => {
    for (const name of ['projects', 'assets', 'snapshots', 'prefs']) req.result.createObjectStore(name)
  }
  req.onsuccess = () => resolve(req.result)
  req.onerror = () => reject(req.error)
})
async function run<T>(name: string, op: (s: IDBObjectStore) => IDBRequest) {
  const tx = (await db).transaction(name, 'readwrite'),
    req = op(tx.objectStore(name))
  return new Promise<T>((resolve, reject) => {
    tx.oncomplete = () => resolve(req.result)
    tx.onabort = () => reject(tx.error)
  })
}
export const put = (store: string, key: string, data: unknown) => run(store, (s) => s.put(data, key))
export const get = <T>(store: string, key: string) => run<T>(store, (s) => s.get(key))
export const projects = () => run<Project[]>('projects', (s) => s.getAll())
export const save = async (p: Project) => {
  await put('projects', p.id, p)
  await put('prefs', 'last', p.id)
}
export const cache = new Map<string, string>()
export const urls = new Map<string, string>()
export function remember(id: string, src: string) {
  if (urls.has(id)) return
  const raw = atob(src.slice(src.indexOf(',') + 1))
  const data = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) data[i] = raw.charCodeAt(i)
  urls.set(id, URL.createObjectURL(new Blob([data], { type: src.slice(5, src.indexOf(';')) })))
  cache.set(id, src)
}
export async function hydrate(p: Project) {
  for (const v of urls.values()) URL.revokeObjectURL(v)
  urls.clear()
  cache.clear()
  await Promise.all(
    p.assets.map(async (a) => {
      const src = await get<string>('assets', a.id)
      if (src) remember(a.id, src)
    }),
  )
}
