import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Award, BookOpen, Building2, Dices, Flame, Gavel, Landmark, Map, Pencil, Scale, ShieldCheck, Target, TrendingUp } from 'lucide-react'
import { ACHIEVEMENTS, derive, weekKey } from '../../game/engine'
import { REWARDS, WEEKLY_GOAL_ACTIVITIES } from '../../game/config'
import { ACH_LABEL, LOG_LABEL } from '../../game/strings'
import { getLesson } from '../../data/lessons'
import { useCity } from '../../lib/city'
import { useI18n } from '../../lib/i18n'
import { CityMap } from './Iso'

export default function Overview() {
  const { state, tr, call, errText } = useCity(false)
  const { lang } = useI18n()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ cityName: '', mayor: '' })
  const [err, setErr] = useState<string | null>(null)
  const [now] = useState(() => new Date())
  if (!state) return null
  const d = derive(state)
  const wk = state.week[weekKey(now)] ?? 0
  const xpPct = Math.round(((state.xp - d.xpLevelStart) / Math.max(1, d.xpNext - d.xpLevelStart)) * 100)

  const startEdit = () => {
    setForm({ cityName: state.cityName, mayor: state.mayor })
    setEditing(true)
    setErr(null)
  }
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const r = await call({ type: 'rename', cityName: form.cityName, mayor: form.mayor })
    if (r.ok) setEditing(false)
    else setErr(errText(r.error))
  }

  const stats = [
    { icon: Map, label: tr('plots'), value: `${d.plots} / 12`, color: '#b45309' },
    { icon: Building2, label: tr('buildings'), value: String(d.buildings), color: '#6d3df5' },
    { icon: TrendingUp, label: tr('dev_level'), value: String(d.devLevel), color: '#0ea5e9' },
    { icon: Scale, label: tr('literacy'), value: `${d.literacy}/100`, color: '#16a34a' },
    { icon: ShieldCheck, label: tr('stability'), value: `${d.stability}%`, color: '#e11d48' },
    { icon: Gavel, label: tr('challenges_solved'), value: String(d.challengesSolved), color: '#d97706' },
  ]

  const earn = [
    { label: tr('r_lecture'), r: REWARDS.lecture },
    { label: tr('r_quiz'), r: REWARDS.quizPass },
    { label: tr('r_perfect'), r: REWARDS.quizPerfect },
    { label: tr('r_challenge'), r: REWARDS.challenge },
    { label: tr('r_focus'), r: REWARDS.focus },
    { label: tr('r_streak'), r: REWARDS.streak },
    { label: tr('r_week'), r: REWARDS.weeklyGoal },
  ]

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div className="space-y-5">
        {/* city card */}
        <section className="overflow-hidden rounded-3xl bg-white ring-1 ring-navy-900/5">
          <div className="flex flex-wrap items-start justify-between gap-3 p-6 pb-0">
            {editing ? (
              <form onSubmit={submit} className="flex w-full flex-wrap items-end gap-3">
                <label className="min-w-40 flex-1 text-sm font-semibold text-navy-900/60">
                  {tr('city_name')}
                  <input maxLength={24} value={form.cityName} onChange={(e) => setForm({ ...form, cityName: e.target.value })} className="mt-1 w-full rounded-xl bg-mist px-3 py-2.5 text-navy-900 ring-1 ring-navy-900/10 focus:outline-none focus:ring-2 focus:ring-royal" />
                </label>
                <label className="min-w-40 flex-1 text-sm font-semibold text-navy-900/60">
                  {tr('mayor')}
                  <input maxLength={24} value={form.mayor} onChange={(e) => setForm({ ...form, mayor: e.target.value })} className="mt-1 w-full rounded-xl bg-mist px-3 py-2.5 text-navy-900 ring-1 ring-navy-900/10 focus:outline-none focus:ring-2 focus:ring-royal" />
                </label>
                <button className="rounded-xl bg-royal px-4 py-2.5 font-semibold text-white hover:bg-royal-dark">{tr('save')}</button>
                <button type="button" onClick={() => setEditing(false)} className="rounded-xl px-3 py-2.5 font-semibold text-navy-900/60">{tr('cancel')}</button>
                {err && <p className="w-full text-sm text-rose-700">{err}</p>}
              </form>
            ) : (
              <>
                <div>
                  <h2 className="font-display text-2xl font-bold">{state.cityName}</h2>
                  <p className="text-sm text-navy-900/60">{tr('mayor')}: <b className="text-navy-900">{state.mayor}</b></p>
                </div>
                <button onClick={startEdit} className="flex items-center gap-1.5 rounded-xl bg-mist px-3 py-2 text-sm font-semibold hover:bg-[#eceef7]"><Pencil size={14} /> {tr('edit')}</button>
              </>
            )}
          </div>
          <div className="bg-gradient-to-b from-white to-[#eef9e6] px-2 pt-2 sm:px-8">
            <CityMap state={state} compact />
          </div>
          <div className="flex flex-wrap gap-2 border-t border-navy-900/5 p-4">
            <Link to="/city/board" className="flex items-center gap-2 rounded-2xl bg-navy-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-royal"><Dices size={16} /> {tr('play')}</Link>
            <Link to="/city/build" className="flex items-center gap-2 rounded-2xl bg-lime px-4 py-2.5 text-sm font-bold text-navy-950 hover:bg-[#d4ff4a]"><Building2 size={16} /> {tr('build_now')}</Link>
            <Link to="/theory" className="flex items-center gap-2 rounded-2xl bg-mist px-4 py-2.5 text-sm font-bold hover:bg-[#eceef7]"><BookOpen size={16} /> {tr('go_learn')}</Link>
          </div>
        </section>

        {/* stats */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3" data-testid="overview-stats">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl bg-white p-4 ring-1 ring-navy-900/5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: s.color + '18', color: s.color }}><s.icon size={18} /></span>
              <p className="mt-3 text-xs font-semibold text-navy-900/55">{s.label}</p>
              <p className="font-display text-xl font-bold">{s.value}</p>
            </div>
          ))}
        </section>

        {/* level & weekly goal */}
        <section className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-3xl bg-navy-900 p-5 text-white">
            <p className="text-sm font-semibold text-violet">{tr('level')} {d.level}</p>
            <p className="font-display mt-1 text-2xl font-bold">{state.xp} <span className="text-base text-white/50">/ {d.xpNext} XP</span></p>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-violet transition-all" style={{ width: `${xpPct}%` }} /></div>
            <p className="mt-3 flex items-center gap-2 text-sm text-white/70"><Flame size={15} className="text-coral" /> {tr('streak')}: <b className="text-white">{d.streak}</b></p>
          </div>
          <div className="rounded-3xl bg-white p-5 ring-1 ring-navy-900/5">
            <p className="flex items-center gap-2 text-sm font-semibold text-royal"><Target size={16} /> {tr('week_goal')}</p>
            <p className="font-display mt-1 text-2xl font-bold">{Math.min(wk, WEEKLY_GOAL_ACTIVITIES)} <span className="text-base text-navy-900/40">/ {WEEKLY_GOAL_ACTIVITIES}</span></p>
            <p className="text-xs text-navy-900/55">{tr('week_goal_sub')} · +{REWARDS.weeklyGoal.coins} {tr('coins').toLowerCase()}</p>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-mist"><div className="h-full rounded-full bg-lime-dark transition-all" style={{ width: `${Math.min(100, (wk / WEEKLY_GOAL_ACTIVITIES) * 100)}%` }} /></div>
          </div>
        </section>
      </div>

      <div className="space-y-5">
        {state.missions.length > 0 && (
          <section className="rounded-3xl bg-rose-50 p-5 ring-1 ring-rose-200">
            <h3 className="font-display font-bold text-rose-900">{tr('missions')}</h3>
            <p className="mt-1 text-sm text-rose-900/70">{tr('missions_sub')}</p>
            <ul className="mt-3 space-y-2">
              {state.missions.map((id) => (
                <li key={id}>
                  <Link to={`/lesson/${id}`} className="group flex items-center gap-3 rounded-2xl bg-white p-3 text-sm font-semibold hover:ring-2 hover:ring-rose-300">
                    <BookOpen size={16} className="shrink-0 text-rose-500" />
                    <span className="flex-1">{getLesson(id)?.title}</span>
                    <ArrowRight size={16} className="text-rose-400 transition group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="rounded-3xl bg-white p-5 ring-1 ring-navy-900/5">
          <h3 className="font-display font-bold">{tr('how_earn')}</h3>
          <p className="mt-1 text-sm text-navy-900/60">{tr('how_earn_sub')}</p>
          <ul className="mt-4 divide-y divide-navy-900/5">
            {earn.map((e) => (
              <li key={e.label} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span>{e.label}</span>
                <span className="flex shrink-0 gap-2 font-semibold">
                  <span className="text-amber-600">+{e.r.coins}</span>
                  <span className="text-royal">+{e.r.xp} XP</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-navy-900/50">{tr('guest_note')}</p>
        </section>

        <section className="rounded-3xl bg-white p-5 ring-1 ring-navy-900/5">
          <h3 className="font-display flex items-center gap-2 font-bold"><Award size={18} className="text-amber-500" /> {tr('achievements')} <span className="text-sm text-navy-900/40">{d.achievements.length}/{ACHIEVEMENTS.length}</span></h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {ACHIEVEMENTS.map((a) => {
              const has = d.achievements.includes(a)
              return (
                <span key={a} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${has ? 'bg-amber-100 text-amber-900' : 'bg-mist text-navy-900/35'}`}>
                  {has ? '★ ' : ''}{ACH_LABEL[a][lang]}
                </span>
              )
            })}
          </div>
        </section>

        <section className="rounded-3xl bg-white p-5 ring-1 ring-navy-900/5">
          <h3 className="font-display flex items-center gap-2 font-bold"><Landmark size={18} className="text-royal" /> {tr('recent')}</h3>
          {state.log.length === 0 ? (
            <p className="mt-3 text-sm text-navy-900/55">{tr('nothing')}</p>
          ) : (
            <ul className="mt-3 max-h-72 space-y-1.5 overflow-y-auto">
              {state.log.slice(0, 12).map((l, i) => (
                <li key={l.at + i} className="flex items-center gap-3 rounded-xl bg-mist px-3 py-2 text-sm">
                  <span className="min-w-0 flex-1 truncate">{LOG_LABEL[l.k]?.[lang] ?? l.k}</span>
                  {!!l.coins && <span className={`shrink-0 font-semibold ${l.coins > 0 ? 'text-amber-600' : 'text-navy-900/50'}`}>{l.coins > 0 ? '+' : ''}{l.coins}</span>}
                  {!!l.xp && <span className="shrink-0 font-semibold text-royal">+{l.xp} XP</span>}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
