const $ = (selector) => document.querySelector(selector)
const icon = (name) => '<svg aria-hidden="true"><use href="assets/icons.svg#' + name + '"/></svg>'
document.querySelectorAll('[data-icon]').forEach((i) => (i.innerHTML = icon(i.dataset.icon)))

const projects = [
  [
    'ResearchOS',
    'AI research · TypeScript / Supabase',
    'An AI research workspace with conversation history, downloadable PDF reports and usage analytics. The chat service streams agent events and refunds credits when a run fails or produces an empty response.',
    'micromanus-v1-backup',
  ],
  [
    'ATOM V2',
    'Activity tracking · Spring Boot / Kafka',
    'An event-driven activity platform with JWT authentication and OpenAPI documentation. Redis and PostgreSQL support the backend, while Prometheus and Grafana expose system behavior.',
  ],
  [
    'LogStream',
    'Distributed logs · Partitions / Offsets',
    'An append-only log engine inspired by Kafka. Producers write to partitions while consumers track their own read positions. Retention policies control how long messages remain available.',
  ],
  [
    'Loan Risk Management',
    'Risk scoring · Java / RabbitMQ',
    'A prototype developed for my GSoC 2025 application. A scoring service loads risk parameters from a repository. RabbitMQ publishers and consumers handle asynchronous assessments.',
    'Loan-Risk-Management-v_1',
  ],
  [
    'JobLens',
    'Job matching · Java / Gmail',
    'A pipeline for extracting openings from email. It matches skills and experience ranges, then removes duplicate listings before presenting the results.',
    'JobLens',
  ],
  [
    'Policy transactions',
    'Oracle · JTA / XA',
    'A transaction coordinator asks every participating database to prepare. Only unanimous approval lets the policy go through. Try the simplified failure scenario in the lab.',
  ],
]

const dialog = $('dialog')
function show(i) {
  const [name, tech, story, repo] = projects[i]
  const link = repo
    ? '<a class="btn" href="https://github.com/APerumalRaj/' + repo + '">View source ↗</a>'
    : i === 5
      ? '<a class="btn" href="#lab">Try the lab ↓</a>'
      : ''
  $('article').innerHTML =
    '<small>' + tech + '</small><h2 id="detail">' + name + '</h2><p>' + story + '</p>' + link
  dialog.showModal()
}
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close()
}

const stage = $('#stage')
let model
projects.slice(0, 5).forEach(([name, tech], i) => {
  const row = document.createElement('button')
  row.innerHTML =
    '<b>0' + (i + 1) + '</b><span>' + name + '<small>' + tech + '</small></span><i>' + icon('arrow') + '</i>'
  row.onclick = () => show(i)
  row.onpointerenter = row.onfocus = () => model?.highlight(i)
  row.onpointerleave = row.onblur = () => model?.highlight(-1)
  $('#list').append(row)
})
document.querySelectorAll('#labels button').forEach((button, i) => {
  button.onclick = () => show([5, 2, 3][i])
  button.onpointerenter = button.onfocus = () => model?.highlight(i * 2)
  button.onpointerleave = button.onblur = () => model?.highlight(-1)
})

// Both the navigation and the camera use the same section positions.
// Scroll stays native, including touch momentum, keyboard and deep links.
const chapters = Array.from(document.querySelectorAll('main section'))
const nav = Array.from(document.querySelectorAll('nav a'))
const compact = matchMedia('(max-width:800px), (max-aspect-ratio:9/10)')
const reduced = matchMedia('(prefers-reduced-motion:reduce)')
const pause = $('#pause')
const next = $('#next')
let paused = reduced.matches,
  current = -1,
  flight = null
let layout,
  position = 0
const clamp = (v) => Math.min(1, Math.max(0, v))
function measure() {
  layout = chapters.map((section) => {
    const space = section.querySelector('.space')
    const top = section.offsetTop
    return {
      top,
      height: section.offsetHeight,
      copy: section.firstElementChild,
      center: space.getBoundingClientRect().top + scrollY - top + space.offsetHeight / 2,
      size: Math.min(innerWidth * 0.98, space.offsetHeight),
    }
  })
  sync()
}
function select(index) {
  if (current === index) return
  current = index
  nav.forEach((a, i) =>
    i === index ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'),
  )
  const last = index === chapters.length - 1
  next.href = '#' + chapters[last ? 0 : index + 1].id
  next.querySelector('span').textContent = last ? 'Back to top' : 'Scroll to explore'
  next.querySelector('i').innerHTML = icon(last ? 'back' : 'mouse')
  $('.progress b').textContent = '0' + (index + 1)
  $('.progress').style.setProperty('--progress', (index + 1) * 20 + '%')
  $('#labels').hidden = index !== 0
  $('#send').hidden = index !== 0
  $('.hint span').textContent = index === 1 ? 'Select a layer or drag to rotate' : 'Drag to rotate'
  model?.highlight(-1)
}
function sync() {
  const y = Math.max(0, scrollY)
  // Keep taller sections in their resting pose until the bottom enters the viewport.
  const index = Math.max(
    0,
    layout.findLastIndex((item) => item.top <= y + 1),
  )
  const a = layout[index],
    b = layout[index + 1] || a
  const travel = Math.min(innerHeight, a.height)
  const t = a === b ? 0 : clamp(1 - (b.top - y) / travel)
  position = index + t
  stage.toggleAttribute('data-moving', !paused && t > 0.12 && t < 0.88)
  select(Math.round(position))
  if (compact.matches) {
    const start = a.center - Math.max(0, a.height - travel)
    const center = t ? start + (b.center - start) * t : a.center - (y - a.top)
    stage.style.top = center + 'px'
    stage.style.setProperty('--offset', innerHeight / 2 - center + 'px')
    stage.style.setProperty('--size', a.size + (b.size - a.size) * t + 'px')
  } else {
    stage.style.removeProperty('top')
    stage.style.removeProperty('--size')
  }
  layout.forEach(({ copy }, i) => {
    const delta = Math.max(-1, Math.min(1, i - position))
    copy.style.transform =
      paused || delta === 0
        ? ''
        : 'translateZ(' +
          -280 * Math.abs(delta) +
          'px) rotateX(' +
          -22 * delta +
          'deg) rotateY(' +
          22 * delta +
          'deg)'
    copy.style.opacity = paused ? '' : 1 - clamp((Math.abs(delta) - 0.1) * 2.5)
  })
  if (flight && Math.abs(index + t - current) > 0.04) finishFlight()
  if (!flight) model?.scroll(paused ? current : position)
  stage.style.setProperty('--lift', paused || flight ? 0 : Math.sin(t * Math.PI) ** 2)
  stage.style.opacity = !flight && compact.matches && !paused ? 1 - Math.sin(t * Math.PI) ** 2 * 0.35 : 1
}

function menu(open) {
  $('#nav').classList.toggle('open', open)
  $('#menu').setAttribute('aria-expanded', open)
  $('#menu i').innerHTML = icon(open ? 'x' : 'menu')
}
$('#menu').onclick = () => menu(!$('#nav').classList.contains('open'))
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') menu(false)
})
function finishFlight() {
  if (!flight) return
  flight.animations.forEach((a) => a.cancel())
  clearTimeout(flight.timer)
  flight = null
  delete stage.dataset.flying
  model?.scroll(position)
}
function navigate(index) {
  const from = current
  finishFlight()
  const top = layout[index].top
  window.scrollTo({ top, behavior: 'instant' })
  if (paused || index === from) {
    sync()
    return
  }
  // Carry the outgoing text with the old camera, bypassing intermediate chapters.
  const direction = Math.sign(index - from)
  const offset = scrollY - layout[from].top
  const animations = [
    stage.animate(
      [
        {
          transform:
            'translate(-50%,-50%) translateY(' +
            (compact.matches ? layout[from].center - layout[index].center : 0) +
            'px)',
        },
        {
          transform: compact.matches
            ? 'translate(-50%,-50%) translateY(var(--offset)) scale(1.15)'
            : 'translate(-50%,-50%) translateX(-20vw) scale(1.2)',
        },
        { transform: 'translate(-50%,-50%)' },
      ],
      { duration: 1050, easing: 'ease-in-out' },
    ),
    layout[from].copy.animate(
      [
        { transform: 'translateY(' + offset + 'px)', opacity: 1 },
        {
          transform:
            'translateY(' + offset + 'px) translate3d(-18%,-8%,-500px) rotateY(' + direction * 56 + 'deg)',
          opacity: 0,
        },
      ],
      { duration: 340, easing: 'ease-in', fill: 'forwards' },
    ),
    layout[index].copy.animate(
      [
        { transform: 'translate3d(28%,10%,-420px) rotateY(' + -direction * 55 + 'deg)', opacity: 0 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 480, delay: 660, easing: 'cubic-bezier(.25,.72,.4,1)', fill: 'both' },
    ),
  ]
  stage.dataset.flying = ''
  flight = { animations, timer: setTimeout(finishFlight, 1150) }
  sync()
  model?.fly(index)
}
document.addEventListener('click', (e) => {
  if (e.composedPath().includes($('#menu'))) return
  if ($('#nav').classList.contains('open')) menu(false)
  const link = e.target.closest('a[href^="#"]')
  if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const index = chapters.findIndex((section) => '#' + section.id === link.hash)
  if (index < 0) return
  e.preventDefault()
  if (dialog.open) dialog.close()
  if (location.hash !== link.hash) history.pushState(null, '', link.hash)
  navigate(index)
  const target = chapters[index]
  target.tabIndex = -1
  target.focus({ preventScroll: true })
})
window.addEventListener('popstate', () =>
  navigate(
    Math.max(
      0,
      chapters.findIndex((s) => '#' + s.id === location.hash),
    ),
  ),
)
window.addEventListener('scroll', sync, { passive: true })
// A single physical wheel notch can snap all the way back to its starting
// point in Chromium. Only assist when the native scroll made no progress.
let wheelTimer,
  wheelOrigin,
  wheelDistance = 0
window.addEventListener(
  'wheel',
  (e) => {
    if (e.ctrlKey || !e.deltaY || dialog.open || flight) return
    if (!wheelTimer) wheelOrigin = current
    wheelDistance += e.deltaY * (e.deltaMode === 1 ? 32 : 1)
    clearTimeout(wheelTimer)
    wheelTimer = setTimeout(() => {
      const direction = Math.sign(wheelDistance)
      const section = layout[current]
      const end = section.top + Math.max(0, section.height - innerHeight)
      const atEdge = Math.abs(scrollY - (direction > 0 ? end : section.top)) < 2
      if (
        !flight &&
        !dialog.open &&
        atEdge &&
        current === wheelOrigin &&
        Math.abs(wheelDistance) >= 80 &&
        layout[current + direction]
      ) {
        const target = layout[current + direction]
        const top = target.top + (direction < 0 ? Math.max(0, target.height - innerHeight) : 0)
        window.scrollTo({ top, behavior: paused ? 'instant' : 'smooth' })
      }
      wheelTimer = null
      wheelDistance = 0
    }, 240)
  },
  { passive: true },
)
window.addEventListener('resize', measure)
new ResizeObserver(measure).observe($('main'))
measure()
document.fonts.ready.then(measure)
function motion(off) {
  paused = off
  finishFlight()
  pause.setAttribute('aria-label', paused ? 'Resume motion' : 'Pause motion')
  pause.querySelector('i').innerHTML = icon(paused ? 'play' : 'pause')
  pause.querySelector('span').textContent = paused ? 'Motion off' : 'Motion on'
  document.body.classList.toggle('paused', paused)
  model?.pause(paused)
  sync()
}
pause.onclick = () => motion(!paused)
reduced.onchange = () => motion(reduced.matches)
motion(paused)

const nodes = ['Policy', 'Risk', 'Reinsurance', 'Accounting']
function paint(state, reject = false) {
  $('#nodes').innerHTML = nodes
    .map(
      (name, i) =>
        '<div>' +
        name +
        (reject && i === 2 ? '<span class="rejected">Rejected' : '<span>' + state) +
        '</span></div>',
    )
    .join('')
  model?.transaction(state, reject)
}
paint('Idle')
$('#run').onclick = () => {
  const fail = $('#fail').checked
  $('#run').disabled = $('#fail').disabled = true
  paint('Preparing')
  $('#result').textContent = 'Requesting a vote from each database…'
  setTimeout(() => paint('Prepared', fail), 850)
  setTimeout(() => {
    paint(fail ? 'Rolled back' : 'Committed', fail)
    $('#result').textContent = fail
      ? 'Reinsurance rejected the write. The other three rolled back. No policy was created.'
      : 'All four databases voted yes. The coordinator committed the policy.'
    $('#run').disabled = $('#fail').disabled = false
  }, 2150)
}
const send = $('#send')
send.onclick = () => {
  send.disabled = true
  model?.trace()
  ;['API gateway', 'Event stream', 'Database', 'Trace complete', 'Send request'].forEach((step, i) => {
    setTimeout(() => {
      send.querySelector('span').textContent = step
      if (i === 4) send.disabled = false
    }, i * 850)
  })
}
// Browsers without WebGL still get five layered planes with CSS perspective.
function renderFallback() {
  const stack = document.createElement('div')
  stack.className = 'planes'
  stack.setAttribute('aria-hidden', 'true')
  for (let i = 0; i < 5; i++) {
    const plane = document.createElement('div')
    plane.style.setProperty('--layer', 2 - i)
    stack.append(plane)
  }
  stage.prepend(stack)
  const pose = (value) => {
    stack.dataset.pose = Math.round(value)
  }
  pose(current)
  model = {
    fly: pose,
    scroll: pose,
    pause: () => {},
    trace: () => [0, 2, 4, -1].forEach((layer, i) => setTimeout(() => model.highlight(layer), 850 * i)),
    transaction: (state) => {
      stack.dataset.state = state
    },
    highlight: (index) =>
      Array.from(stack.children).forEach((el, i) => el.classList.toggle('active', index === i)),
  }
}
function fallback() {
  if (stage.classList.contains('static')) return
  stage.classList.add('static')
  stage.classList.remove('live')
  model = null
  renderFallback()
}
const canvas = $('canvas')
canvas.addEventListener('webglcontextlost', fallback)
if (canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' })) {
  import('./scene.js?v=2')
    .then(({ createScene }) => {
      model = createScene(canvas, position, paused, show)
      stage.classList.add('live')
    })
    .catch((e) => {
      console.error(e)
      fallback()
    })
} else fallback()
