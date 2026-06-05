import { useState, useEffect } from 'react'

const SHEET_URL = "https://script.google.com/macros/s/AKfycbxXDDMb0Ddt5SQWUBHIAfO0x7ugqSj59iLT8Z1J7yWW9CvVtk795utx1-zGeHys9tmS/exec"

const ACTIVITIES = ['PvP', 'PvE', 'Raid', 'Nightfall']
const STAT_NAMES = ['Mobility', 'Resilience', 'Recovery', 'Discipline', 'Intellect', 'Strength']

const ELEMENT_COLORS = {
  Kinetic: 'text-slate-300', Solar: 'text-orange-400',
  Arc: 'text-cyan-400', Void: 'text-purple-400',
  Stasis: 'text-blue-300', Strand: 'text-emerald-400',
}
const ELEMENT_BG = {
  Kinetic: 'bg-slate-700', Solar: 'bg-orange-900/60',
  Arc: 'bg-cyan-900/60', Void: 'bg-purple-900/60',
  Stasis: 'bg-blue-900/60', Strand: 'bg-emerald-900/60',
}

const EMPTY_LOADOUT = { name: '', kinetic: null, energy: null, heavy: null, helmet: null, gauntlets: null, chest: null, legs: null }
const EMPTY_STATS = { Mobility: 2, Resilience: 2, Recovery: 2, Discipline: 2, Intellect: 2, Strength: 2 }

function tierLabel(val) {
  if (val >= 10) return 'T10'
  if (val >= 7) return 'T7+'
  if (val >= 4) return 'T4+'
  return 'T' + val
}
function parseStats(statString) {
  if (!statString) return {}
  return statString.split(',').reduce((acc, part) => {
    const [name, val] = part.split('+')
    if (name && val) acc[name.trim()] = Number(val.trim())
    return acc
  }, {})
}

export default function App() {
  const [weapons, setWeapons] = useState([])   // ← fixed: was DEMO_WEAPONS
  const [armor, setArmor] = useState([])   // ← fixed: was DEMO_ARMOR
  const [activity, setActivity] = useState('PvE')
  const [loadouts, setLoadouts] = useState([{ ...EMPTY_LOADOUT, name: 'Loadout 1' }])
  const [activeSlot, setActiveSlot] = useState(0)
  const [stats, setStats] = useState({ 0: { ...EMPTY_STATS } })
  const [compareMode, setCompareMode] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetch(SHEET_URL, { redirect: 'follow' })
      .then(r => r.json())
      .then(data => {
        console.log("Sheet response:", data)
        if (!data.success) throw new Error(data.error || "Sheet returned success: false")
        if (data.weapons) setWeapons(data.weapons)
        if (data.armor) setArmor(data.armor)
        setLoading(false)
      })
      .catch(err => {
        console.error("Fetch error:", err)
        setError(err.message)
        setLoading(false)
      })
  }, [])

  const filteredWeapons = (type) =>
    weapons.filter(w => w.type === type && w.activities.includes(activity))

  const filteredArmor = (slot) =>
    armor.filter(a => a.slot === slot)

  function setWeapon(slot, weapon) {
    setLoadouts(prev => prev.map((l, i) => i === activeSlot ? { ...l, [slot]: weapon } : l))
  }

  function setArmorPiece(slot, piece) {
    const key = slot.toLowerCase()
    setLoadouts(prev => prev.map((l, i) => i === activeSlot ? { ...l, [key]: piece } : l))
  }

  function addLoadout() {
    if (loadouts.length >= 3) return
    const idx = loadouts.length
    setLoadouts(prev => [...prev, { ...EMPTY_LOADOUT, name: `Loadout ${idx + 1}` }])
    setStats(prev => ({ ...prev, [idx]: { ...EMPTY_STATS } }))
    setActiveSlot(idx)
  }


  function deleteLoadout() {
    if (loadouts.length <= 1) return
    const newLoadouts = loadouts
      .filter((_, i) => i !== activeSlot)
      .map((l, i) => ({ ...l, name: `Loadout ${i + 1}` }))  // ← renumber
    const newStats = {}
    newLoadouts.forEach((_, i) => {
      const oldIdx = i < activeSlot ? i : i + 1
      newStats[i] = stats[oldIdx] || { ...EMPTY_STATS }
    })
    setLoadouts(newLoadouts)
    setStats(newStats)
    setActiveSlot(Math.min(activeSlot, newLoadouts.length - 1))
  }
  function setStat(stat, val) {
    setStats(prev => ({ ...prev, [activeSlot]: { ...prev[activeSlot], [stat]: Number(val) } }))
  }

  function totalTier(idx) {
    return Object.values(stats[idx] || EMPTY_STATS).reduce((a, b) => a + b, 0)
  }

  const lo = loadouts[activeSlot]
  const st = stats[activeSlot] || EMPTY_STATS

  // ── LOADING ──
  if (loading) return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-12 text-center">
        <div className="text-4xl mb-4 animate-pulse">⚡</div>
        <p className="text-yellow-500/70 font-mono tracking-widest text-sm uppercase">Loading from Sheet…</p>
      </div>
    </div>
  )

  // ── ERROR ──
  if (error) return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6">
      <div className="bg-zinc-900 border border-red-900/50 rounded-2xl p-8 max-w-md text-center flex flex-col gap-4">
        <div className="text-4xl">⚠️</div>
        <h2 className="text-white font-black uppercase tracking-wider">Connection Failed</h2>
        <p className="text-red-400 text-sm font-mono bg-red-950/40 rounded-lg px-4 py-3 border border-red-900/40">{error}</p>
        <div className="text-zinc-500 text-xs text-left flex flex-col gap-1">
          <p className="text-zinc-400 font-semibold mb-1">Check:</p>
          <p>1. Apps Script is deployed as a Web App</p>
          <p>2. Access is set to <span className="text-yellow-400">Anyone</span></p>
          <p>3. Tab names are exactly <span className="text-yellow-400">Weapons</span> and <span className="text-yellow-400">Armor</span></p>
          <p>4. You redeployed after your last code change</p>
        </div>
        <button
          onClick={() => { setLoading(true); setError(null); window.location.reload() }}
          className="w-full py-3 bg-zinc-700 hover:bg-zinc-600 text-white font-bold rounded-xl text-sm uppercase tracking-wider transition-all"
        >
          Retry
        </button>
      </div>
    </div>
  )

  // ── MAIN APP ──
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100" style={{ fontFamily: "'Barlow Condensed', 'Rajdhani', sans-serif" }}>

      {/* TOP BAR */}
      <div className="border-b border-zinc-800 bg-zinc-900/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚡</span>
            <div>
              <h1 className="text-xl font-black tracking-[0.15em] uppercase text-white leading-none">Loadout Planner</h1>
              <p className="text-xs text-zinc-500 tracking-widest uppercase">Destiny 2</p>
            </div>
          </div>
          <span className="text-xs bg-emerald-900/50 text-emerald-400 border border-emerald-700/40 px-3 py-1 rounded-full font-mono">
            {weapons.length}W · {armor.length}A loaded
          </span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6 flex flex-col gap-6">

        {/* ACTIVITY FILTER */}
        <section>
          <p className="text-xs text-zinc-500 uppercase tracking-[0.2em] mb-2 font-semibold">Activity Filter</p>
          <div className="flex gap-2 flex-wrap">
            {ACTIVITIES.map(a => (
              <button key={a} onClick={() => setActivity(a)}
                className={`px-5 py-2 rounded-lg text-sm font-bold uppercase tracking-widest border transition-all duration-150
                  ${activity === a
                    ? 'bg-yellow-500 text-zinc-950 border-yellow-400 shadow-lg shadow-yellow-900/40'
                    : 'bg-zinc-800 text-zinc-400 border-zinc-700 hover:border-yellow-600 hover:text-yellow-400'}`}>
                {a}
              </button>
            ))}
          </div>
        </section>

        {/* LOADOUT TABS */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            {loadouts.map((l, i) => (
              <button key={i} onClick={() => setActiveSlot(i)}
                className={`px-4 py-2 rounded-lg text-sm font-bold uppercase tracking-wider border transition-all
                  ${activeSlot === i
                    ? 'bg-zinc-700 text-white border-zinc-500'
                    : 'bg-zinc-900 text-zinc-500 border-zinc-800 hover:border-zinc-600 hover:text-zinc-300'}`}>
                {l.name}
              </button>
            ))}

            {loadouts.length > 1 && (
              <button
                onClick={deleteLoadout}
                className="px-3 py-2 rounded-lg text-sm font-bold border border-zinc-800 text-zinc-600 hover:border-red-700 hover:text-red-500 hover:bg-red-950/30 transition-all"
                title={`Delete ${loadouts[activeSlot].name}`}
              >
                ✕
              </button>
            )}

            {loadouts.length < 3 && (
              <button onClick={addLoadout}
                className="px-4 py-2 rounded-lg text-sm font-bold border border-dashed border-zinc-700 text-zinc-600 hover:border-yellow-600 hover:text-yellow-500 transition-all">
                + Add
              </button>
            )}
            <button onClick={() => setCompareMode(c => !c)}
              className={`ml-auto px-4 py-2 rounded-lg text-sm font-bold uppercase tracking-wider border transition-all
                ${compareMode
                  ? 'bg-yellow-500 text-zinc-950 border-yellow-400'
                  : 'bg-zinc-900 text-zinc-500 border-zinc-800 hover:border-yellow-600 hover:text-yellow-400'}`}>
              Compare
            </button>
          </div>

          {/* LOADOUT BUILDER */}
          {!compareMode && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* WEAPONS */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-col gap-4">
                <p className="text-xs text-zinc-500 uppercase tracking-[0.2em] font-semibold">
                  Weapons {weapons.length === 0 && <span className="text-red-400 normal-case">— none loaded from Sheet</span>}
                </p>
                {['kinetic', 'energy', 'heavy'].map(slot => {
                  const typeMap = { kinetic: 'Kinetic', energy: 'Energy', heavy: 'Heavy' }
                  const options = filteredWeapons(typeMap[slot])
                  const selected = lo[slot]
                  return (
                    <div key={slot}>
                      <p className="text-xs text-zinc-600 uppercase tracking-wider mb-1.5 font-semibold">{slot}</p>
                      <select
                        value={selected?.id || ''}
                        onChange={e => setWeapon(slot, options.find(w => w.id === e.target.value) || null)}
                        className="w-full bg-zinc-800 border border-zinc-700 text-zinc-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-yellow-500 appearance-none cursor-pointer"
                      >
                        <option value="">— Select {slot} weapon —</option>
                        {options.map(w => (
                          <option key={w.id} value={w.id}>{w.name} ({w.archetype})</option>
                        ))}
                      </select>
                      {selected && (
                        <div className={`mt-1.5 flex items-center gap-2 px-3 py-1.5 rounded-lg ${ELEMENT_BG[selected.element] || 'bg-zinc-800/50'}`}>
                          <span className={`text-xs font-bold ${ELEMENT_COLORS[selected.element] || 'text-zinc-400'}`}>{selected.element}</span>
                          <span className="text-zinc-400 text-xs">·</span>
                          <span className="text-zinc-300 text-xs truncate">{selected.perks}</span>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              {/* ARMOR */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-col gap-4">
                <p className="text-xs text-zinc-500 uppercase tracking-[0.2em] font-semibold">
                  Armor {armor.length === 0 && <span className="text-red-400 normal-case">— none loaded from Sheet</span>}
                </p>
                {['Helmet', 'Gauntlets', 'Chest', 'Legs'].map(slot => {
                  const key = slot.toLowerCase()
                  const options = filteredArmor(slot)
                  const selected = lo[key]
                  return (
                    <div key={slot}>
                      <p className="text-xs text-zinc-600 uppercase tracking-wider mb-1.5 font-semibold">{slot}</p>
                      <select
                        value={selected?.id || ''}
                        onChange={e => setArmorPiece(slot, options.find(a => a.id === e.target.value) || null)}
                        className="w-full bg-zinc-800 border border-zinc-700 text-zinc-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-yellow-500 appearance-none cursor-pointer"
                      >
                        <option value="">— Select {slot} —</option>
                        {options.map(a => (
                          <option key={a.id} value={a.id}>{a.name} ({a.class})</option>
                        ))}
                      </select>
                      {selected && (
                        <div className="mt-1.5 px-3 py-1.5 rounded-lg bg-zinc-800/50">
                          <span className="text-zinc-400 text-xs">{selected.perks}</span>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* COMPARE MODE */}
          {compareMode && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {loadouts.map((l, idx) => (
                <div key={idx} className={`bg-zinc-900 border rounded-2xl p-5 flex flex-col gap-3 ${idx === activeSlot ? 'border-yellow-600/60' : 'border-zinc-800'}`}>
                  <p className="text-sm font-black uppercase tracking-widest text-white">{l.name}</p>
                  {['kinetic', 'energy', 'heavy'].map(slot => (
                    <div key={slot} className="flex justify-between items-center">
                      <span className="text-xs text-zinc-600 uppercase">{slot}</span>
                      <span className="text-xs text-zinc-300 font-semibold truncate max-w-32 text-right">
                        {l[slot]?.name || <span className="text-zinc-700">—</span>}
                      </span>
                    </div>
                  ))}

                  {/* ARMOR STAT TOTALS */}
                  <div className="border-t border-zinc-800 pt-2 mt-1 flex flex-col gap-1.5">
                    <p className="text-xs text-zinc-600 uppercase tracking-wider font-semibold mb-1">Armor Stats</p>
                    {STAT_NAMES.map(stat => {
                      const total = ['helmet', 'gauntlets', 'chest', 'legs'].reduce((sum, slot) => {
                        const parsed = parseStats(l[slot]?.stats)
                        return sum + (parsed[stat] || 0)
                      }, 0)
                      return (
                        <div key={stat} className="flex justify-between items-center">
                          <span className="text-xs text-zinc-500">{stat}</span>
                          <div className="flex items-center gap-2">
                            <div className="w-20 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${total >= 70 ? 'bg-yellow-400' : total >= 40 ? 'bg-emerald-500' : 'bg-zinc-600'}`}
                                style={{ width: `${Math.min((total / 100) * 100, 100)}%` }}
                              />
                            </div>
                            <span className={`text-xs font-bold w-6 text-right ${total >= 70 ? 'text-yellow-400' : total >= 40 ? 'text-emerald-400' : 'text-zinc-500'}`}>
                              {total}
                            </span>
                          </div>
                        </div>
                      )
                    })}
                    <div className="flex justify-between items-center border-t border-zinc-800 pt-1.5 mt-0.5">
                      <span className="text-xs text-zinc-600 uppercase">Total</span>
                      <span className={`text-sm font-black ${['helmet', 'gauntlets', 'chest', 'legs'].reduce((s, slot) => {
                        const parsed = parseStats(l[slot]?.stats)
                        return s + STAT_NAMES.reduce((ss, stat) => ss + (parsed[stat] || 0), 0)
                      }, 0) >= 200
                          ? 'text-yellow-400' : 'text-zinc-300'}`}>
                        {['helmet', 'gauntlets', 'chest', 'legs'].reduce((s, slot) => {
                          const parsed = parseStats(l[slot]?.stats)
                          return s + STAT_NAMES.reduce((ss, stat) => ss + (parsed[stat] || 0), 0)
                        }, 0)}
                      </span>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}

        </section>

        {/* SUMMARY */}
        <section className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
          <p className="text-xs text-zinc-600 uppercase tracking-[0.2em] font-semibold mb-3">Current Loadout Summary</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Kinetic', val: lo.kinetic?.name, sub: lo.kinetic?.archetype },
              { label: 'Energy', val: lo.energy?.name, sub: lo.energy?.archetype },
              { label: 'Heavy', val: lo.heavy?.name, sub: lo.heavy?.archetype },
              { label: 'Activity', val: activity, sub: `${filteredWeapons('Kinetic').length + filteredWeapons('Energy').length + filteredWeapons('Heavy').length} weapons available` },
            ].map(item => (
              <div key={item.label} className="bg-zinc-800/50 rounded-xl px-4 py-3 border border-zinc-700/50">
                <p className="text-xs text-zinc-600 uppercase tracking-wider font-semibold">{item.label}</p>
                <p className="text-sm font-bold text-zinc-200 mt-0.5 truncate">{item.val || <span className="text-zinc-700">None</span>}</p>
                {item.sub && <p className="text-xs text-zinc-600 mt-0.5 truncate">{item.sub}</p>}
              </div>
            ))}
          </div>
        </section>

      </div>

      <div className="text-center py-6 text-zinc-800 text-xs uppercase tracking-widest font-mono">
        Destiny 2 Loadout Planner · {weapons.length} weapons · {armor.length} armor pieces
      </div>
    </div>
  )
}