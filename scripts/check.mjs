import fs from 'node:fs'
import assert from 'node:assert/strict'
const data = JSON.parse(fs.readFileSync('src/games.json', 'utf8'))
assert.equal(data.length, 100)
assert.equal(new Set(data.map((g) => g.id)).size, 100)
for (const [n, g] of data.entries()) {
  assert(g.name && g.en && g.intro && g.review && g.event && g.slug)
  assert(g.score >= 0 && g.score <= 100 && g.total > 0)
  assert(g.original >= g.price && g.price > 0 && g.saleBase > g.low && g.low > 0)
  assert(Number.isFinite(Date.parse(g.checked)), g.name)
  assert(Math.abs(g.original * (100 - g.discount) - g.price * 100) < 100, g.name)
  const days = [...g.history.map((h) => h.day), g.checked.slice(0, 10)]
  assert(days.every((day, i) => i === 0 || day > days[i - 1]), g.name)
  assert(Math.abs((g.saleBase * (100 - g.cut)) / 100 - g.low) < 1)
  assert(g.history.some((h) => h.price === g.low && h.day === g.date.slice(0, 10)))
  assert(g.date >= '2026-11-19' && g.date < '2026-12-01T02')
  assert(g.direct && g.proof >= '2026-11-27' && g.proof <= '2026-11-30')
  assert(g.history.some((h) => h.price === g.low && h.day === g.proof))
  assert(g.article || g.daily || g.date.slice(0, 10) === g.proof)
  for (const suffix of ['', '-0', '-1', '-2', ...(n < 5 ? ['-hero'] : [])]) {
    const path = 'public/img/' + g.id + suffix + '.webp'
    assert(fs.statSync(path).size > 1000, path)
  }
}
console.log('Checked 100 unique games, CNY prices, dated records and 405 images')
