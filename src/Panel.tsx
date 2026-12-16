import { useEffect, useRef, useState, type ComponentType } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, Dices, Heart, X, Check } from 'lucide-react'
import { Swiper, SwiperSlide } from 'swiper/react'
import type { Swiper as Slider } from 'swiper'
import 'swiper/css'
import { lazy, Suspense } from 'react'
const Chart = lazy(() => import('./Chart'))
import {
  type Mode,
  type Game,
  type Basis,
  art,
  checked,
  games,
  total,
  money,
  amount,
  tip,
  advice,
  short,
  storeUrl,
  bundle,
  useLibrary,
} from './model'
import type { View } from './main'
type Props = {
  view: NonNullable<View>
  open: (v: View) => void
  close: () => void
  navigate: (m: Mode) => void
  list: Game[]
  Favorite: ComponentType<{ g: Game; wide?: boolean }>
}
const link = { target: '_blank', rel: 'noopener noreferrer' }
const steamworks = 'https://partner.steamgames.com/doc/marketing/upcoming_events?l=schinese'
function Detail({ g, Favorite }: { g: Game; Favorite: Props['Favorite'] }) {
  const swiper = useRef<Slider | null>(null)
  const [index, set] = useState(0)
  const records = [...g.history, { day: g.checked.slice(0, 10), price: g.price }].map((p) => ({
    date: short(p.day),
    value: p.price / 100,
  }))
  const pdex = 'https://www.ailiban.com/game.html?id=' + g.id
  const event = 'https://anyoneplaying.com/api/v1/news?locale=zh-Hans&storeCountry=CN&kind=sale&appid=' + g.id
  return (
    <>
      <div className="gallery">
        <Swiper
          rewind
          onSwiper={(s) => {
            swiper.current = s
          }}
          onSlideChange={(s) => set(s.realIndex)}
        >
          {[0, 1, 2].map((i) => (
            <SwiperSlide key={i}>
              <img src={art(g, '-' + i)} alt={g.name + ' 游戏截图 ' + (i + 1)} />
            </SwiperSlide>
          ))}
        </Swiper>
        <button aria-label="上一张截图" onClick={() => swiper.current?.slidePrev()}>
          <ChevronLeft />
        </button>
        <button aria-label="下一张截图" onClick={() => swiper.current?.slideNext()}>
          <ChevronRight />
        </button>
        <span>{index + 1} / 3</span>
      </div>
      <div className="pad">
        <p className="eyebrow">{g.en}</p>
        <h2>{g.name}</h2>
        <div className="facts">
          {[
            g.genre,
            g.cn ? '简体中文' : '无简体中文',
            g.online ? '支持联机' : '无在线联机',
            g.coop ? '支持合作' : '',
            g.score + '% 好评 · ' + amount(g.total) + ' 条',
          ]
            .filter(Boolean)
            .map((v) => (
              <span key={v}>{v}</span>
            ))}
        </div>
        <p>{g.intro}</p>
        <p>{g.review}</p>
        <div className="prices">
          <p>
            黑五 · {g.status}
            <b className="lime">{money(g.low)}</b>
          </p>
          <p>
            当时原价<b>{money(g.saleBase)}</b>
          </p>
          <p>
            现价快照<b>{money(g.price)}</b>
          </p>
          <p>
            黑五省下<b>{money(g.saleBase - g.low)}</b>
          </p>
        </div>
        <div className="advice">
          <h3>冬促建议 · {tip(g)}</h3>
          {advice(g)}
        </div>
        <h3>国区价格记录</h3>
        <p className="muted">
          {short(g.proof)} 黑五档折扣 −{g.cut}% · 仅展示有记录的采样点，间隔不等
        </p>
        <Suspense fallback={<div className="chart" style={{ height: 164 }} />}>
          <Chart records={records} />
        </Suspense>
        <p className="muted">
          现价采集于 {g.checked.slice(0, 16).replace('T', ' ')}（北京时间）。优惠可能变化，以结算页为准。
        </p>
        <div className="sources">
          <a href={g.article || (g.daily ? pdex : event)} {...link}>
            黑五记录 ↗
          </a>
          <a href={'https://steamdb.info/app/' + g.id + '/#pricehistory'} {...link}>
            SteamDB 史低 ↗
          </a>
          <a href={'https://anyoneplaying.com/zh-hans/games/' + g.id + '/' + g.slug} {...link}>
            国区数据 ↗
          </a>
          {g.daily && g.article && (
            <a href={pdex} {...link}>
              每日价格 ↗
            </a>
          )}
          {g.history[0].day < '2026-11-19' && (
            <a {...link} href={'https://steamdb.cx/app/' + g.id + '/prices?region=cn'}>
              早期记录 ↗
            </a>
          )}
        </div>
      </div>
      <div className="actions">
        <a className="primary" {...link} href={storeUrl(g)}>
          前往 Steam <ArrowUpRight size={18} />
        </a>
        <Favorite g={g} wide />
      </div>
    </>
  )
}
function Budget({ list, navigate, open }: Props) {
  const [basis, setBasis] = useState<Basis>('price'),
    [value, setValue] = useState('300')
  const [result, show] = useState<Game[] | null>(null)
  const add = useLibrary((s) => s.add)
  const cents = Math.round(Number(value) * 100)
  return (
    <div className="pad">
      <h2>预算选购</h2>
      <p>从当前列表的 {list.length} 款游戏里，优先挑选好评率高的作品。每次最多推荐 6 款。</p>
      <div className="seg">
        {(['price', 'low'] as const).map((k) => (
          <button
            key={k}
            aria-pressed={basis === k}
            onClick={() => {
              setBasis(k)
              show(null)
            }}
          >
            {k === 'price' ? '按现价' : '按史低价'}
          </button>
        ))}
      </div>
      <p className="muted">
        {basis === 'low'
          ? '用于规划冬促心愿单，实际价格可能更高。'
          : '采用商店现价快照，加入心愿单不会产生订单。'}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (cents > 0) show(bundle(list, cents, basis))
        }}
      >
        <label>
          ¥
          <input
            type="number"
            required
            min=".01"
            max="100000"
            step=".01"
            aria-label="预算金额"
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              show(null)
            }}
          />
        </label>
        <button className="primary" disabled={!list.length}>
          <Dices size={18} />
          {result ? '换一组' : '生成组合'}
        </button>
      </form>
      {!list.length && <p>当前列表为空，请先返回游戏库选择范围。</p>}
      {result &&
        (result.length ? (
          <>
            <h3>
              合计 {money(total(result, basis))} · 剩余 {money(cents - total(result, basis))}
            </h3>
            {result.map((g) => (
              <button className="pick" key={g.id} onClick={() => open(g)}>
                <img src={art(g)} alt="" />
                {g.name}
                <b>{money(g[basis])}</b>
              </button>
            ))}
            <button
              className="primary blockBtn"
              onClick={() => {
                add(result.map((g) => g.id))
                navigate('saved')
              }}
            >
              <Heart size={18} />
              全部加入心愿单
            </button>
          </>
        ) : (
          <p>没有符合当前预算的游戏，可以提高金额或调整筛选。</p>
        ))}
    </div>
  )
}
function Stats() {
  const [basis, toggle] = useState<Basis>('low')
  const ranges = [0, 10, 30, 50, 100, 200, Infinity]
  return (
    <div className="pad">
      <h2>价格统计</h2>
      <p>Steam 国区 100 款入选游戏 · {checked}</p>
      <div className="prices three">
        <p>
          平均黑五折扣
          <b className="lime">−{Math.round(games.reduce((a, g) => a + g.cut, 0) / games.length)}%</b>
        </p>
        <p>
          最低黑五价<b>{money(Math.min(...games.map((g) => g.low)))}</b>
        </p>
        <p>
          目前达史低<b>{games.filter((g) => g.price <= g.low).length} 款</b>
        </p>
      </div>
      <h3>价格分布</h3>
      <div className="seg">
        {(['low', 'price'] as const).map((k) => (
          <button key={k} aria-pressed={basis === k} onClick={() => toggle(k)}>
            {k === 'low' ? '黑五史低' : '现价快照'}
          </button>
        ))}
      </div>
      {ranges.slice(1).map((r, i) => {
        const n = games.filter((g) => g[basis] > ranges[i] * 100 && g[basis] <= r * 100).length
        return (
          <div className="hist" key={r}>
            <span>{!i ? '≤ ¥10' : r === Infinity ? '＞ ¥200' : '¥' + ranges[i] + '–' + r}</span>
            <div>
              <i style={{ width: n + '%' }} />
            </div>
            <b>{n} 款</b>
          </div>
        )
      })}
      <p className="muted">价格正好落在分界点时计入较低一档。</p>
      <h3>史低记录</h3>
      {['新史低', '平史低', '史低'].map((s) => (
        <p key={s}>
          <Check size={15} className="inline lime" /> {s === '史低' ? '首次出现时间未确认' : s} ·{' '}
          {games.filter((g) => g.status === s).length} 款
        </p>
      ))}
    </div>
  )
}
function Info() {
  return (
    <div className="pad prose">
      <h2>数据说明</h2>
      <h3>黑五档的 100 款游戏</h3>
      <p>
        北京时间 2026 年 11 月 27 日 02:00 至 12 月 1 日 02:00，Steam
        在折扣页集中展示黑五优惠。游戏由发行商独立定价，有些优惠提前开始。入选游戏均有专题期间的国区低价佐证。
      </p>
      <p>
        我们将 Anyone Playing 的人民币降价记录与 SteamDB 的 Chinese Yuan
        最低价比对，再用同期折扣清单或日期快照核实。部分清单将价格四舍五入至角，本站保留原始记录至分。仅含
        Steam 游戏本体，排除激活码、额外优惠券和 DLC。
      </p>
      <h3>如何读价格</h3>
      <p>
        「新史低」依据当期新低盘点，「平史低」表示能找到此前相同的价格。其余仅标「史低」。卡片折扣和划线价均对应黑五，黑五记录于
        2026 年 12 月 12 日核对。国区现价采集于 {checked}（北京时间）。
      </p>
      <p>
        冬促从北京时间 12 月 18
        日开始。建议参考现价和黑五档史低的差额，折扣能否重现由发行商决定。前往商店前请确认游戏版本、价格和语言。
      </p>
      <h3>选品与心愿单</h3>
      <p>
        TOP 10 综合考虑玩法、口碑和价格，排序为编辑推荐。好评率取 Steam
        商店购买者全语言评价快照。心愿单仅保存在本机浏览器，清理站点数据后会重置。
      </p>
      <div className="sources">
        <a {...link} href={steamworks}>
          Steam 活动日历 ↗
        </a>
        <a {...link} href="https://steamdb.info/">
          SteamDB ↗
        </a>
        <a {...link} href="https://anyoneplaying.com/zh-hans/">
          Anyone Playing ↗
        </a>
        <a {...link} href="https://vgtip.3loumao.org/article/steam-hei-se-xing-qi-wu-da.html">
          黑五新低盘点 ↗
        </a>
      </div>
      <p className="muted">
        本页为独立选购指南。商标、封面和截图均归原权利人所有。游戏素材来自 Steam 商店及其官方素材库。
      </p>
    </div>
  )
}
export default function Panel(props: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const { view, close, Favorite } = props
  useEffect(() => {
    const el = ref.current!
    const overflow = document.body.style.overflow
    el.showModal()
    document.body.style.overflow = 'hidden'
    el.scrollTop = 0
    return () => {
      el.close()
      document.body.style.overflow = overflow
    }
  }, [view])
  return (
    <dialog
      ref={ref}
      aria-label={
        typeof view === 'string'
          ? { info: '数据说明', stats: '价格统计', budget: '预算选购' }[view]
          : view.name
      }
      className={typeof view === 'string' ? 'modal' : 'drawer'}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div>
        <button aria-label="关闭" className="close" onClick={close}>
          <X size={20} />
        </button>
        {view === 'stats' ? (
          <Stats />
        ) : view === 'budget' ? (
          <Budget {...props} />
        ) : view === 'info' ? (
          <Info />
        ) : (
          <Detail g={view} Favorite={Favorite} />
        )}
      </div>
    </dialog>
  )
}
