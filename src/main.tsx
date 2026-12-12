import { useEffect, useRef, useState, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { motion, MotionConfig } from 'motion/react'
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  Search,
  X,
  Menu,
  SlidersHorizontal,
  ArrowDownWideNarrow,
  ChevronDown,
  Dices,
  ThumbsUp,
  Flame,
  Info,
  Check,
  Users,
  ArrowUp,
  CircleDollarSign,
  Plus,
  Clock3,
} from 'lucide-react'
import {
  games,
  art,
  type Game,
  type Mode,
  filterGames,
  useLibrary,
  checked,
  flags,
  groups,
  levels,
  sorts,
  money,
  total,
  rank,
  tip,
} from './model'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource-variable/noto-sans-sc'
import './style.css'
import './secondary.css'

const Panel = lazy(() => import('./Panel'))
export type View = 'budget' | 'stats' | 'info' | Game | null
function Favorite({ g, wide = false }: { g: Game; wide?: boolean }) {
  const liked = useLibrary((s) => s.saved.includes(g.id)),
    toggle = useLibrary((s) => s.toggle)
  return (
    <button
      className={'favorite ' + (wide ? 'wide ' : '') + (liked ? 'liked' : '')}
      aria-pressed={liked}
      aria-label={(liked ? '移出心愿单 ' : '加入心愿单 ') + g.name}
      onClick={() => toggle(g.id)}
    >
      <Heart size={wide ? 19 : 17} fill={liked ? 'currentColor' : 'none'} />
      {wide && (liked ? '已加入心愿单' : '加入心愿单')}
    </button>
  )
}

function Spotlight({ open }: { open: (g: Game) => void }) {
  const [index, set] = useState(0)
  const start = useRef(0)
  const g = games[index]
  const move = (step: number) => set((index + step + 5) % 5)
  return (
    <section
      className="hero"
      aria-label="黑五精选轮播"
      aria-roledescription="轮播"
      onTouchStart={(e) => (start.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - start.current
        if (Math.abs(dx) > 65) move(dx < 0 ? 1 : -1)
      }}
    >
      <div className="backdrop">
        <img
          className={'cover hero-' + index}
          key={index}
          fetchPriority="high"
          src={art(g, '-hero')}
          alt=""
        />
      </div>
      <div className="wrap stage">
        <motion.div
          key={index}
          className="feature"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          aria-live="polite"
        >
          <div className="kicker">
            <Flame size={17} fill="currentColor" /> 黑五精选 <i /> <span>BLACK FRIDAY 2026</span>
          </div>
          <h1 className={g.name.length > 9 ? 'long' : ''}>
            {index === 0 ? (
              <>
                赛博朋克 <em>2077</em>
              </>
            ) : (
              g.name
            )}
          </h1>
          <div className="meta">
            <span>{g.genre}</span>
            <b />
            <span>{g.online ? '多人联机' : '单人游戏'}</span>
            <b />
            <span>{g.cn ? '简体中文' : '无简中'}</span>
            <b />
            <span className="rating">
              <ThumbsUp size={15} fill="currentColor" />
              {g.score}% 好评
            </span>
          </div>
          <p>{g.intro}</p>
          <div className="cost">
            <strong>−{g.cut}%</strong>
            <span className="hero-price">{money(g.low)}</span>
            <small>{g.status}</small>
            <i />
            <span className="now">现价 {money(g.price)}</span>
          </div>
          <div className="flex gap-3">
            <button className="primary" onClick={() => open(g)}>
              查看详情 <ArrowUpRight size={19} />
            </button>
            <Favorite g={g} wide />
          </div>
        </motion.div>
        <div className="switcher">
          <div className="sequence">
            <span>0{index + 1}</span>
            <div>
              <i style={{ width: 20 * (index + 1) + '%' }} />
            </div>
            05
            <button aria-label="上一款" onClick={() => move(-1)}>
              <ChevronLeft size={20} />
            </button>
            <button aria-label="下一款" onClick={() => move(1)}>
              <ChevronRight size={20} />
            </button>
          </div>
          <div className="thumbs">
            {games.slice(0, 5).map((v, i) => (
              <button
                key={v.id}
                aria-label={'切换至' + v.name}
                aria-pressed={index === i}
                onClick={() => set(i)}
              >
                <img src={art(v)} alt={v.name} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Card({ g, open, top }: { g: Game; open: () => void; top: boolean }) {
  return (
    <article className="card">
      <div className="poster">
        <img loading={rank(g) > 8 ? 'lazy' : 'eager'} src={art(g)} alt="" />
        {top && <strong className="rank">#{rank(g)}</strong>}
      </div>
      <div className="details">
        <h3>
          <button className="stretched" onClick={open}>
            {g.name}
          </button>
        </h3>
        <div className="sub">
          <span>{g.genre}</span>
          {g.online && <Users size={14} />}
          <span className="rating">
            <ThumbsUp size={13} />
            {g.score}%
          </span>
        </div>
        {top && <p>{g.review}</p>}
        <div className="card-price">
          <strong>−{g.cut}%</strong>
          <em>{money(g.low)}</em>
          <small>{g.status}</small>
          <s>{money(g.saleBase)}</s>
        </div>
        <div className="footline">
          现价 {money(g.price)}
          <span className={g.price <= g.low ? 'lime' : ''}>{tip(g)}</span>
        </div>
      </div>
      <Favorite g={g} />
    </article>
  )
}

function App() {
  const [mode, setMode] = useState<Mode>('all'),
    [view, open] = useState<View>(null)
  const [genre, setGenre] = useState(''),
    [query, setQuery] = useState(''),
    [max, setMax] = useState(0)
  const [sort, setSort] = useState(sorts[0]),
    [filters, setFilters] = useState<string[]>([])
  const [filter, setFilter] = useState(false),
    [menu, setMenu] = useState(false),
    [up, setUp] = useState(false)
  const input = useRef<HTMLInputElement>(null),
    library = useRef<HTMLElement>(null)
  const saved = useLibrary((s) => s.saved)
  const allSaved = games.filter((g) => saved.includes(g.id))
  const list = filterGames(mode, saved, query, genre, max, filters, sort)
  const count = filters.length + (max ? 1 : 0)
  const reset = () => {
    setFilters([])
    setGenre('')
    setMax(0)
    setQuery('')
    setSort(sorts[0])
    setFilter(false)
  }
  const scroll = () => requestAnimationFrame(() => library.current?.scrollIntoView({ block: 'start' }))
  function navigate(m: Mode) {
    setMenu(false)
    open(null)
    reset()
    setMode(m)
    if (m === 'all') window.scrollTo({ top: 0 })
    else scroll()
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (view) return
      if (e.key === '/' && e.target !== input.current) {
        e.preventDefault()
        input.current?.focus()
      }
      if (e.key === 'Escape') {
        setFilter(false)
        setMenu(false)
        input.current?.blur()
      }
    }
    const check = () => setUp(scrollY > 750)
    window.addEventListener('keydown', key)
    window.addEventListener('scroll', check)
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('scroll', check)
    }
  }, [view])
  const rand = () => {
    if (list.length) open(list[Math.floor(Math.random() * list.length)])
  }
  return (
    <>
      <header>
        <div className="wrap bar">
          <button className="logo" onClick={() => navigate('all')}>
            <img alt="" src="./mark.svg" />
            折游社
          </button>
          <nav className={menu ? 'shown' : ''}>
            <button aria-current={mode === 'all'} onClick={() => navigate('all')}>
              发现游戏
            </button>
            <button aria-current={mode === 'top'} onClick={() => navigate('top')}>
              必玩 TOP 10
            </button>
            <button
              onClick={() => {
                open('stats')
                setMenu(false)
              }}
            >
              价格统计
            </button>
            <button
              onClick={() => {
                open('budget')
                setMenu(false)
              }}
            >
              预算选购
            </button>
          </nav>
          <label className="search">
            <Search size={18} />
            <input
              ref={input}
              aria-label="搜索游戏"
              placeholder="搜索游戏…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setMenu(false)
                scroll()
              }}
            />
            {query ? (
              <button
                onClick={() => {
                  setQuery('')
                  input.current?.focus()
                }}
                aria-label="清除搜索"
              >
                <X size={16} />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
          </label>
          <button
            className={'wishlist ' + (mode === 'saved' ? 'active' : '')}
            onClick={() => navigate('saved')}
          >
            <Heart size={19} />
            <span>心愿单</span>
            <b>{allSaved.length}</b>
          </button>
          <button
            className="hamburger"
            aria-expanded={menu}
            aria-label="导航菜单"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>
        {mode === 'all' && <Spotlight open={open} />}
        <section ref={library} className={'wrap library ' + (mode !== 'all' ? 'standalone' : '')}>
          <div className="toolrow">
            <div className="title">
              <i />
              <h2>{mode === 'saved' ? '我的心愿单' : mode === 'top' ? '必玩 TOP 10' : '史低游戏库'}</h2>
              <b>{list.length}</b>
              <button className="info" onClick={() => open('info')} aria-label="数据说明">
                <Info size={16} />
              </button>
            </div>
            <div className="tools">
              <button onClick={rand} disabled={!list.length} className="random">
                <Dices size={18} />
                随机发现
              </button>
              <button
                aria-expanded={filter}
                className={'borderbtn ' + (filter || count ? 'active' : '')}
                onClick={() => {
                  setFilter(!filter)
                  if (!filter) scroll()
                }}
              >
                <SlidersHorizontal size={16} />
                筛选{count > 0 ? ' · ' + count : ''}
              </button>
              <label className="borderbtn">
                <ArrowDownWideNarrow size={17} />
                {sort}
                <ChevronDown size={15} />
                <select
                  aria-label="排序"
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value)
                    scroll()
                  }}
                >
                  {sorts.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>
          {mode === 'saved' && allSaved.length > 0 && (
            <div className="summary">
              {(['original', 'price', 'low'] as const).map((key, i) => (
                <p key={key}>
                  {['原价合计', '现价合计', '史低合计'][i]}
                  <strong>{money(total(allSaved, key))}</strong>
                </p>
              ))}
              <button className="primary" onClick={() => open('budget')}>
                <CircleDollarSign size={18} />
                按预算挑选
              </button>
            </div>
          )}
          <div className="categories">
            {['', ...groups].map((v) => (
              <button aria-pressed={genre === v} key={v} onClick={() => setGenre(v)}>
                {v || '全部'}
              </button>
            ))}
          </div>
          {filter && (
            <div className="filters">
              <div>
                史低预算
                {[0, ...levels].map((v) => (
                  <button key={v} aria-pressed={v === max} onClick={() => setMax(v)}>
                    {v ? '¥' + v + ' 以内' : '不限'}
                  </button>
                ))}
              </div>
              <div>
                更多条件
                {flags.map((v) => (
                  <button
                    key={v}
                    aria-pressed={filters.includes(v)}
                    onClick={() =>
                      setFilters(filters.includes(v) ? filters.filter((f) => f !== v) : [...filters, v])
                    }
                  >
                    {filters.includes(v) ? <Check size={14} /> : <Plus size={14} />}
                    {v}
                  </button>
                ))}
              </div>
              <button className="reset" onClick={reset}>
                重置所有条件
              </button>
            </div>
          )}
          <div className="stamp">
            <span>Steam 国区 · 2026 黑五回顾</span>
            <span>
              <Clock3 size={13} /> 现价快照 {checked.replaceAll('-', '.')}
            </span>
            {(count > 0 || genre || query) && <button onClick={reset}>清除筛选</button>}
          </div>
          {list.length ? (
            <div className="gridwall">
              {list.map((g) => (
                <Card key={g.id} g={g} open={() => open(g)} top={mode === 'top'} />
              ))}
            </div>
          ) : (
            <div className="empty">
              <h3>{mode === 'saved' && !allSaved.length ? '心愿单还是空的' : '没有符合条件的游戏'}</h3>
              <button
                className="primary"
                onClick={() => (mode === 'saved' && !allSaved.length ? navigate('all') : reset())}
              >
                {mode === 'saved' && !allSaved.length ? '去发现游戏' : '清除筛选'}
              </button>
            </div>
          )}
        </section>
      </main>
      <footer className="wrap">
        <span>折游社 / 2026 · 非 Steam 官方站点</span>
        <button onClick={() => open('info')}>
          数据来源与说明 <Info size={14} />
        </button>
      </footer>
      {up && (
        <button
          className="up"
          aria-label="回到顶部"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <ArrowUp size={19} />
        </button>
      )}
      {view && (
        <Suspense fallback={<div className="loading">加载中…</div>}>
          <Panel
            view={view}
            list={list}
            close={() => open(null)}
            open={open}
            navigate={navigate}
            Favorite={Favorite}
          />
        </Suspense>
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user">
    <App />
  </MotionConfig>,
)
