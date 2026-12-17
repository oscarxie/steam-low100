import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import games from './games.json'

export { games }
export type Game = (typeof games)[number]
export type Mode = 'all' | 'top' | 'saved'
export const art = (g: Game, ext = '') => './img/' + g.id + ext + '.webp'
export const money = (n: number) =>
  '¥' +
  (n / 100)
    .toFixed(2)
    .replace(/\.00$/, '')
    .replace(/(\.\d)0$/, '$1')
export const amount = (n: number) => (n >= 10000 ? (n / 10000).toFixed(1) + ' 万' : n.toLocaleString())
export const short = (s: string) => s.slice(5, 10).replace('-', '/')
export const rank = (g: Game) => games.indexOf(g) + 1
const days = games.map((g) => g.checked.slice(0, 10)).sort()
export const checked = days[0] === days.at(-1) ? days[0] : days[0] + ' — ' + days.at(-1)
export const storeUrl = (g: Game) => 'https://store.steampowered.com/app/' + g.id + '/?cc=cn&l=schinese'
export const tip = (g: Game) =>
  g.price <= g.low ? '现在入手' : g.discount && g.price < g.low * 1.2 ? '建议观望' : '等降价'
export function advice(g: Game) {
  if (g.price < g.low) return `现价比黑五低 ${money(g.low - g.price)}。购买前请核对商店结算价。`
  if (g.price === g.low) return '现价与黑五低价持平。购买前请核对商店结算价。'
  const status = g.discount ? '目前有折扣' : '目前按原价出售'
  return `${status}，比黑五低价高 ${money(g.price - g.low)}。可以等到接近 ${money(g.low)} 时再考虑入手。`
}
export const groups = [...new Set(games.map((g) => g.genre))]
export const levels = [10, 30, 50, 100, 200]
export const sorts = [
  '编辑推荐',
  '史低价从低到高',
  '现价从低到高',
  '折扣从高到低',
  '好评率优先',
  '评价数优先',
]
export const flags = ['简体中文', '支持联机', '黑五新史低', '现价达到史低', '确认平史低']
export const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]/g, '')
export function filterGames(
  mode: Mode,
  saved: number[],
  q: string,
  genre: string,
  max: number,
  options: string[],
  sort: string,
) {
  const all = games.filter((g, i) => {
    if ((mode === 'top' && i >= 10) || (mode === 'saved' && !saved.includes(g.id))) return false
    if ((genre && g.genre !== genre) || (max && g.low > max * 100)) return false
    if (q && ![g.name, g.en, ...g.aliases, String(g.id)].some((s) => norm(s).includes(norm(q)))) return false
    return options.every(
      (f) => [g.cn, g.online, g.status === '新史低', g.price <= g.low, g.repeat][flags.indexOf(f)],
    )
  })
  return all.sort(
    (a, b) =>
      [0, a.low - b.low, a.price - b.price, b.cut - a.cut, b.score - a.score, b.total - a.total][
        sorts.indexOf(sort)
      ],
  )
}
type Library = { saved: number[]; toggle: (id: number) => void; add: (ids: number[]) => void }
export const useLibrary = create<Library>()(
  persist(
    (set) => ({
      saved: [],
      toggle: (id) =>
        set((s) => ({ saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [...s.saved, id] })),
      add: (ids) => set((s) => ({ saved: [...new Set([...s.saved, ...ids])] })),
    }),
    { name: 'zys-library-v1' },
  ),
)

export type Basis = 'price' | 'low' | 'original'
export const total = (list: Game[], key: Basis) => list.reduce((v, g) => v + g[key], 0)
// Randomize among high-rated games, then fill with other affordable picks.
export function bundle(list: Game[], cents: number, key: Basis) {
  const picks: Game[] = []
  const candidates = list
    .map((g) => ({ g, weight: g.score + Math.random() * 30 }))
    .sort((a, b) => b.weight - a.weight)
  for (const { g } of candidates) {
    if (g[key] > cents) continue
    picks.push(g)
    cents -= g[key]
    if (picks.length === 6) break
  }
  return picks
}
