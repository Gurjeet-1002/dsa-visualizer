// DSA Visualizer: the player, the race and the comparison table.
// Every algorithm is run once up front (algorithms.js records each step); the player then
// just shows step number N, so it can go forwards, backwards or jump anywhere.

const $ = (id) => document.getElementById(id)
const state = {
  key: new URLSearchParams(location.search).get('algo') in ALGOS ? new URLSearchParams(location.search).get('algo') : 'quick',
  input: [],
  steps: [],
  at: 0,
  playing: false,
  timer: null,
}

/* ---------- Algorithm list ---------- */
function renderList() {
  const groups = {}
  for (const [key, a] of Object.entries(ALGOS)) (groups[a.group] ??= []).push([key, a])
  $('algo-list').innerHTML = Object.entries(groups)
    .map(
      ([g, list]) => `<p class="group mono">${g}</p>` + list.map(([key, a]) => `<button data-algo="${key}" class="${key === state.key ? 'on' : ''}">${a.name}<span class="bigo mono">${a.facts.avg}</span></button>`).join(''),
    )
    .join('')
}
$('algo-list').addEventListener('click', (e) => {
  const b = e.target.closest('[data-algo]')
  if (b) choose(b.dataset.algo)
})

function choose(key, keepInput = false) {
  state.key = key
  const algo = ALGOS[key]
  renderList()
  $('algo-name').textContent = algo.name
  $('algo-about').textContent = algo.about
  $('code-file').textContent = `${key === 'quick' ? 'quick_sort' : algo.name.toLowerCase().replace(/[^a-z]+/g, '_').replace(/_$/, '')}.py`
  $('facts').innerHTML = [
    ['Best', algo.facts.best],
    ['Average', algo.facts.avg],
    ['Worst', algo.facts.worst],
    ['Space', algo.facts.space],
    ['Stable', algo.facts.stable],
  ]
    .map(([k, v]) => `<div><span class="label">${k}</span><span class="v mono">${v}</span></div>`)
    .join('')
  $('code').innerHTML = algo.code
    .split('\n')
    .map((l, i) => `<span class="ln" data-line="${i + 1}"><i>${i + 1}</i>${highlight(l) || ' '}</span>`)
    .join('')
  $('k-opt').hidden = !algo.takesK
  const url = new URL(location.href)
  url.searchParams.set('algo', key)
  history.replaceState(null, '', url)
  if (!keepInput) state.input = algo.data(Number($('size').value))
  else if (algo.sortedInput) state.input = [...state.input].sort((x, y) => x - y)
  prepare()
}

/** Light syntax colouring for the Python */
function highlight(line) {
  const esc = line.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return esc
    .replace(/\b(def|for|in|range|if|else|while|return|and|not|abs|len)\b/g, '<b class="kw">$1</b>')
    .replace(/\b(\d+)\b/g, '<b class="nu">$1</b>')
    .replace(/(#.*)$/, '<b class="cm">$1</b>')
}

/* ---------- Running and showing a step ---------- */
function prepare() {
  stop()
  const R = ALGOS[state.key].run(state.input, { k: Number($('k').value) })
  state.steps = [{ ...R.steps[0], arr: [...state.input], line: 0, note: 'Ready. Press play, or step through with → ', marks: {}, ptr: {}, range: null, aux: null, sorted: [], cmp: 0, swp: 0 }, ...R.steps]
  state.at = 0
  buildBars()
  $('scrub').max = state.steps.length - 1
  show()
}

function buildBars() {
  const n = state.input.length
  $('bars').innerHTML = state.input
    .map((_, i) => `<div class="bar-slot"><div class="bar"><span class="val"></span></div><span class="ptr mono"></span></div>`)
    .join('')
  $('bars').style.setProperty('--n', n)
  $('bars').classList.toggle('dense', n > 24)
}

function show() {
  const s = state.steps[state.at]
  const max = Math.max(...state.input, 1)
  const slots = $('bars').children
  const sorted = new Set(s.sorted)
  // which pointer names sit under each bar
  const ptrs = {}
  for (const [name, idx] of Object.entries(s.ptr)) if (idx >= 0 && idx < slots.length) (ptrs[idx] ??= []).push(name)
  s.arr.forEach((v, i) => {
    const slot = slots[i]
    const bar = slot.firstChild
    bar.style.height = `${Math.max(2, (v / max) * 100)}%`
    bar.firstChild.textContent = v
    bar.className = 'bar'
    const m = s.marks[i]
    if (m) bar.classList.add(`m-${m}`)
    else if (sorted.has(i)) bar.classList.add('m-sorted')
    if (s.range && (i < s.range[0] || i > s.range[1])) bar.classList.add('dim')
    slot.lastChild.textContent = (ptrs[i] ?? []).join(' ')
  })
  // the helper row (merge's result, insertion's key, zeros' temp)
  const aux = $('aux')
  if (s.aux) {
    aux.hidden = false
    aux.innerHTML = `<span class="aux-label mono">${s.aux.label}</span>` + s.aux.values.map((v, i) => `<span class="cell mono ${i === s.aux.hi ? 'hi' : ''}">${v}</span>`).join('') + (s.aux.values.length ? '' : '<span class="muted small">empty</span>')
  } else aux.hidden = true

  $('note').textContent = s.note
  $('note').classList.toggle('done', state.at === state.steps.length - 1)
  $('c-cmp').textContent = s.cmp
  $('c-swp').textContent = s.swp
  $('scrub').value = state.at
  $('step-count').textContent = `${state.at} / ${state.steps.length - 1}`
  // the running line of Python
  const code = $('code')
  code.querySelectorAll('.ln.on').forEach((l) => l.classList.remove('on'))
  const ln = code.querySelector(`.ln[data-line="${s.line}"]`)
  if (ln) {
    ln.classList.add('on')
    const top = ln.offsetTop - code.clientHeight / 2
    code.scrollTo({ top, behavior: 'smooth' })
  }
  if ($('sound').checked && state.playing) beep(s)
}

/* ---------- Player ---------- */
const delay = () => [700, 480, 340, 240, 170, 120, 80, 50, 28, 12][Number($('speed').value) - 1]
function play() {
  if (state.at >= state.steps.length - 1) state.at = 0
  state.playing = true
  $('btn-play').textContent = '⏸'
  $('btn-play').setAttribute('aria-label', 'Pause')
  const tick = () => {
    if (state.at >= state.steps.length - 1) return stop()
    state.at++
    show()
    state.timer = setTimeout(tick, delay())
  }
  tick()
}
function stop() {
  state.playing = false
  clearTimeout(state.timer)
  $('btn-play').textContent = '▶'
  $('btn-play').setAttribute('aria-label', 'Play')
}
const go = (to) => {
  stop()
  state.at = Math.max(0, Math.min(state.steps.length - 1, to))
  show()
}
$('btn-play').addEventListener('click', () => (state.playing ? stop() : play()))
$('btn-next').addEventListener('click', () => go(state.at + 1))
$('btn-back').addEventListener('click', () => go(state.at - 1))
$('btn-reset').addEventListener('click', () => go(0))
$('scrub').addEventListener('input', (e) => go(Number(e.target.value)))
$('btn-shuffle').addEventListener('click', () => choose(state.key))
$('size').addEventListener('input', (e) => {
  $('size-val').textContent = e.target.value
  choose(state.key)
})
$('k').addEventListener('change', prepare)
$('custom').addEventListener('submit', (e) => {
  e.preventDefault()
  const nums = $('custom-input')
    .value.split(/[\s,]+/)
    .filter(Boolean)
    .map(Number)
  if (nums.length < 2 || nums.length > 40 || nums.some((v) => !Number.isInteger(v) || v < 0 || v > 999)) {
    $('note').textContent = 'Type 2 to 40 whole numbers from 0 to 999, separated by commas.'
    $('note').classList.add('err')
    return
  }
  $('note').classList.remove('err')
  state.input = nums
  choose(state.key, true)
})
document.addEventListener('keydown', (e) => {
  if (e.target.matches('input, select, textarea')) return
  if (e.key === ' ') {
    e.preventDefault()
    state.playing ? stop() : play()
  } else if (e.key === 'ArrowRight') go(state.at + 1)
  else if (e.key === 'ArrowLeft') go(state.at - 1)
  else if (e.key === 'Home') go(0)
})

/* ---------- Sound: a short tone, higher for bigger numbers ---------- */
let ac = null
function beep(s) {
  const idx = Object.keys(s.marks)[0]
  if (idx === undefined) return
  ac ??= new AudioContext()
  const v = s.arr[idx]
  const o = ac.createOscillator()
  const g = ac.createGain()
  o.type = s.marks[idx] === 'swap' || s.marks[idx] === 'write' ? 'triangle' : 'sine'
  o.frequency.value = 220 + (v / Math.max(...state.input, 1)) * 660
  g.gain.setValueAtTime(0.06, ac.currentTime)
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + Math.min(0.12, delay() / 1000))
  o.connect(g).connect(ac.destination)
  o.start()
  o.stop(ac.currentTime + 0.13)
}

/* ---------- The race ---------- */
const RACERS = ['selection', 'bubble', 'insertion', 'merge', 'quick']
const race = { input: [], runs: [], timer: null, tick: 0, finished: [] }

function raceData() {
  const n = 30
  const kind = $('race-kind').value
  let a = Array.from({ length: n }, () => rand(5, 99))
  if (kind === 'nearly') {
    a.sort((x, y) => x - y)
    for (let k = 0; k < 3; k++) {
      const i = rand(0, n - 2)
      ;[a[i], a[i + 1]] = [a[i + 1], a[i]]
    }
  }
  if (kind === 'reversed') a.sort((x, y) => y - x)
  if (kind === 'few') a = a.map((v) => [20, 45, 70, 95][v % 4])
  return a
}

function setupRace() {
  clearInterval(race.timer)
  race.input = raceData()
  race.tick = 0
  race.finished = []
  // fair: every tick gives each algorithm the same budget of operations (comparisons + writes)
  race.runs = RACERS.map((key) => {
    const steps = ALGOS[key].run(race.input).steps
    return { key, steps, at: 0, total: steps[steps.length - 1].cmp + steps[steps.length - 1].swp }
  })
  const max = Math.max(...race.input)
  $('race-lanes').innerHTML = race.runs
    .map(
      (r) => `<div class="lane" id="lane-${r.key}">
        <div class="lane-head"><span class="lane-name">${ALGOS[r.key].name}</span><span class="lane-ops mono">0 ops</span><span class="lane-place mono"></span></div>
        <div class="lane-bars">${race.input.map((v) => `<i style="height:${(v / max) * 100}%"></i>`).join('')}</div>
        <div class="lane-progress"><div></div></div>
      </div>`,
    )
    .join('')
  $('race-go').textContent = 'Start race ▶'
}

function runRace() {
  if (race.finished.length === RACERS.length) setupRace()
  clearInterval(race.timer)
  $('race-go').textContent = 'Racing…'
  const max = Math.max(...race.input)
  race.timer = setInterval(() => {
    race.tick += 2
    for (const r of race.runs) {
      if (race.finished.includes(r.key)) continue // done: leave it green
      const lane = $(`lane-${r.key}`)
      // move on to the last step that fits in the operations spent so far
      while (r.at < r.steps.length - 1 && r.steps[r.at + 1].cmp + r.steps[r.at + 1].swp <= race.tick) r.at++
      if (race.tick >= r.total) r.at = r.steps.length - 1
      const i = r.at
      const s = r.steps[i]
      const bars = lane.querySelector('.lane-bars').children
      const marked = s.marks
      const done = new Set(s.sorted)
      s.arr.forEach((v, k) => {
        bars[k].style.height = `${(v / max) * 100}%`
        bars[k].className = marked[k] ? `m-${marked[k]}` : done.has(k) ? 'm-sorted' : ''
      })
      const spent = Math.min(race.tick, r.total)
      lane.querySelector('.lane-ops').textContent = `${spent} ops`
      lane.querySelector('.lane-progress div').style.width = `${(spent / r.total) * 100}%`
      if (i === r.steps.length - 1 && !race.finished.includes(r.key)) {
        race.finished.push(r.key)
        const place = race.finished.length
        lane.classList.add('done', place === 1 ? 'first' : 'x')
        lane.querySelector('.lane-place').textContent = ['🥇 1st', '2nd', '3rd', '4th', '5th'][place - 1]
        bars.length && [...bars].forEach((b) => (b.className = 'm-sorted'))
      }
    }
    if (race.finished.length === RACERS.length) {
      clearInterval(race.timer)
      $('race-go').textContent = 'Race again ▶'
    }
  }, 22)
}
$('race-go').addEventListener('click', runRace)
$('race-new').addEventListener('click', setupRace)
$('race-kind').addEventListener('change', setupRace)

/* ---------- Comparison table ---------- */
function renderCompare() {
  const rows = Object.entries(ALGOS)
  // a measured average: operations on 5 random arrays of 30
  const ops = (key) => {
    if (!RACERS.includes(key)) return '—'
    let total = 0
    for (let t = 0; t < 5; t++) {
      const R = ALGOS[key].run(ALGOS[key].data(30))
      total += R.cmp + R.swp
    }
    return Math.round(total / 5)
  }
  $('compare-table').innerHTML = `<thead><tr><th>Algorithm</th><th>Best</th><th>Average</th><th>Worst</th><th>Space</th><th>Stable</th><th>Ops for 30 numbers</th></tr></thead>
    <tbody>${rows
      .map(
        ([key, a]) => `<tr data-algo="${key}"><td>${a.name}<span class="muted small"> · ${a.group}</span></td><td class="mono">${a.facts.best}</td><td class="mono">${a.facts.avg}</td><td class="mono ${a.facts.worst.includes('²') ? 'warn' : ''}">${a.facts.worst}</td><td class="mono">${a.facts.space}</td><td>${a.facts.stable}</td><td class="mono">${ops(key)}</td></tr>`,
      )
      .join('')}</tbody>`
}
$('compare-table').addEventListener('click', (e) => {
  const tr = e.target.closest('tr[data-algo]')
  if (!tr) return
  choose(tr.dataset.algo)
  $('visualizer').scrollIntoView({ behavior: 'smooth' })
})

/* ---------- Start ---------- */
choose(state.key)
setupRace()
renderCompare()
