const exhibits = [
  {
    name: 'ResearchOS',
    type: 'AI research',
    short: 'Turn a research question into a conversation, a cost breakdown and a downloadable report.',
    tools: ['TypeScript', 'Supabase', 'LLM APIs'],
    story: [
      'A research run can span several model calls. I built an agent loop that streams progress to the chat and saves the conversation so a user can return to it.',
      'The service deducts a credit before the run. If the agent fails or returns an empty answer, it refunds that credit. Usage events feed the cost dashboard, and saved reports can be exported as PDFs.',
    ],
    repo: 'micromanus-v1-backup',
    demo: 'https://micromanus-v2-backup.vercel.app/',
  },
  {
    name: 'ATOM V2',
    type: 'Activity tracking',
    short: 'Follow an activity event from an authenticated API to monitoring dashboards.',
    tools: ['Spring Boot', 'Kafka', 'Redis', 'PostgreSQL'],
    story: [
      'I designed ATOM V2 around an event stream. Kafka separates the services receiving activity from the consumers that process it. JWT protects the APIs, and OpenAPI documents their contracts.',
      'I added Prometheus metrics and Grafana dashboards to see how the services behave. GitHub Actions runs the build, and Docker images and Kubernetes manifests package the services for deployment.',
    ],
  },
  {
    name: 'LogStream',
    type: 'Event streaming',
    short: 'A Kafka-inspired log engine that lets independent readers replay a stream at their own pace.',
    tools: ['Append-only logs', 'Partitions', 'Offsets'],
    story: [
      'I built a producer API that appends messages to partitions. Each consumer tracks its own position. A slow reader can resume at its offset without forcing faster readers to wait.',
      'The engine handles concurrent producers and consumers. Configurable persistence and retention policies determine which messages survive a restart and how far back a reader can replay.',
    ],
  },
  {
    name: 'Loan Risk Management',
    type: 'Financial services',
    short: 'A lending prototype that separates loan applications from risk assessment.',
    tools: ['Java', 'Spring Boot', 'RabbitMQ'],
    story: [
      'I developed this prototype for my GSoC 2025 application with the MiFOS/MiFIX community. The scoring service reads risk parameters from a repository and uses them to evaluate a loan application.',
      'I modelled applications and risk results separately, then explored asynchronous assessment with RabbitMQ publishers and consumers. This lets the application intake and scoring steps run independently.',
    ],
    repo: 'Loan-Risk-Management-v_1',
  },
  {
    name: 'JobLens',
    type: 'Email automation',
    short: 'Find relevant job openings in an inbox and filter repeated listings.',
    tools: ['Java', 'Gmail', 'JUnit'],
    story: [
      'Job alerts arrive in different formats. I split fetching messages, extracting listings and filtering matches into separate services so each stage can be tested independently.',
      'The filter checks job descriptions against skills and an experience range. Duplicate removal keeps repeated alerts from crowding out other matches.',
    ],
    repo: 'JobLens',
  },
]
const $ = (s) => document.querySelector(s)
const all = (s) => Array.from(document.querySelectorAll(s))
const icon = (name) => '<i><svg aria-hidden="true"><use href="icons.svg#' + name + '"/></svg></i>'
all('[data-icon]').forEach((i) => (i.outerHTML = icon(i.dataset.icon)))

const canvas = $('canvas'),
  dialog = $('dialog')
const preference = matchMedia('(prefers-reduced-motion:reduce)')
const store = 'perumal-museum-seals'
const mod = (i) => (i + exhibits.length) % exhibits.length
let index = 0,
  view = 'hall',
  world,
  muted = true,
  paused = preference.matches
let seals = new Set(),
  audio,
  opening = false
try {
  const saved = JSON.parse(localStorage.getItem(store) || '[]')
  seals = new Set(exhibits.map((e) => e.name).filter((name) => saved.includes(name)))
} catch {}
const open = (i) => seals.has(exhibits[i].name)
function save() {
  try {
    localStorage.setItem(store, JSON.stringify([...seals]))
  } catch {}
}
function chime(freq, duration = 0.32, delay = 0, volume = 0.055) {
  if (muted || !audio) return
  const t = audio.currentTime + delay
  const wave = audio.createOscillator(),
    gain = audio.createGain()
  wave.frequency.value = freq
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.013)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  wave.connect(gain).connect(audio.destination)
  wave.start(t)
  wave.stop(t + duration + 0.01)
}
$('#audio').onclick = () => {
  audio ??= new AudioContext()
  audio.resume()
  muted = !muted
  $('#audio').innerHTML = icon(muted ? 'mute' : 'sound')
  $('#audio').setAttribute('aria-label', muted ? 'Enable sound' : 'Mute sound')
  $('#audio').setAttribute('aria-pressed', !muted)
  chime(392)
  chime(587, 0.64, 0.12)
}
function settings() {
  $('#motion').innerHTML = (paused ? 'Enable motion' : 'Pause motion') + icon(paused ? 'play' : 'pause')
  $('#reset').disabled = !seals.size
}
all('[data-about]').forEach(
  (btn) =>
    (btn.onclick = () => {
      settings()
      dialog.showModal()
    }),
)
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close()
}
function setMotion(off) {
  paused = off
  world?.pause(off)
  document.body.classList.toggle('still', paused)
  settings()
}
preference.onchange = () => setMotion(preference.matches)
$('#motion').onclick = () => setMotion(!paused)
setMotion(paused)
$('#reset').onclick = () => {
  seals.clear()
  save()
  world?.reset()
  settings()
  render()
}

const dots = [],
  pins = []
for (const [i, e] of exhibits.entries()) {
  const dot = document.createElement('button'),
    pin = document.createElement('button')
  dot.innerHTML = '<span></span>'
  dot.setAttribute('aria-label', e.name)
  dot.title = e.name
  dot.onclick = pin.onclick = () => go(i, 'hall')
  $('#progress').append(dot)
  dots.push(dot)
  $('#pins').append(pin)
  pins.push(pin)
}
function render() {
  const e = exhibits[index]
  document.body.dataset.view = view
  $('#number').textContent = 'Exhibit 0' + (index + 1)
  const title = $('h1')
  title.textContent = e.name
  title.classList.toggle('long', e.name.length > 15)
  $('#total').textContent = seals.size + ' / ' + exhibits.length + ' unlocked'
  for (let i = 0; i < exhibits.length; i++) {
    dots[i].classList.toggle('unlocked', open(i))
    pins[i].innerHTML = icon(open(i) ? 'unlock' : 'lock') + exhibits[i].name
    for (const button of [pins[i], dots[i]]) {
      if (i === index) button.setAttribute('aria-current', 'location')
      else button.removeAttribute('aria-current')
    }
  }
  if (view === 'inspect') {
    $('#brief').textContent = e.name
    $('#intro').textContent = e.short
    $('#seal').textContent = e.type
    $('#break').innerHTML = open(index) ? icon('unlock') + 'View details' : icon('lock') + 'Break seal'
    $('#break').disabled = false
  }
  if (view === 'details') {
    $('#story').scrollTop = 0
    $('#title').textContent = e.name
    $('#tag').textContent = '0' + (index + 1) + ' / ' + e.type
    $('#stack').innerHTML = e.tools.map((t) => '<span>' + t + '</span>').join('')
    $('#notes').innerHTML = e.story.map((p) => '<p>' + p + '</p>').join('')
    $('#source').innerHTML = e.repo
      ? '<a class="action" target="_blank" rel="noopener" href="https://github.com/APerumalRaj/' +
        e.repo +
        '">' +
        icon('github') +
        'View code</a>'
      : '<a class="pill" href="mailto:perumalraj024@gmail.com?subject=' +
        encodeURIComponent('Source request for ' + e.name) +
        '">' +
        icon('mail') +
        'Request source</a>'
    if (e.demo)
      $('#source').innerHTML +=
        '<a class="pill" href="' +
        e.demo +
        '" target="_blank" rel="noopener">Live demo' +
        icon('arrow') +
        '</a>'
  }
}
function go(to, mode) {
  if (opening) return
  const old = view,
    from = index
  index = mod(to)
  view = mode
  render()
  if (index !== from) {
    chime([330, 392, 440, 523, 587][index], 0.8)
    if (!paused)
      $('.caption').animate(
        [
          { opacity: 0, translate: '0 7px' },
          { opacity: 1, translate: '0 0' },
        ],
        { duration: 650 },
      )
  } else if (mode === 'inspect') chime(440, 0.42)
  world?.go(index, view)
  if (old !== view) {
    const focus = { hall: '#explore', inspect: '#break', details: '#story', map: '#return' }
    $(focus[view]).focus({ preventScroll: true })
  }
}
function explore() {
  if (opening) return
  if (view === 'hall') go(index, 'inspect')
  else if (view === 'inspect') {
    if (open(index)) {
      go(index, 'details')
      return
    }
    opening = true
    $('#break').disabled = true
    $('#break').innerHTML = icon('unlock') + 'Opening…'
    seals.add(exhibits[index].name)
    save()
    world?.shatter()
    for (const [i, n] of [740, 932, 1108, 1480, 2217].entries()) chime(n, 0.64, i * 0.068, 0.04)
    setTimeout(
      () => {
        opening = false
        go(index, 'details')
      },
      paused ? 0 : 740,
    )
  }
}
$('.next').onclick = () => go(index + 1, 'hall')
$('.prev').onclick = () => go(index - 1, 'hall')
$('#explore').onclick = $('#break').onclick = explore
$('#return').onclick = () => go(index, 'hall')
$('#map').onclick = () => go(index, 'map')
document.addEventListener('keydown', (e) => {
  if (dialog.open || e.altKey || e.ctrlKey || e.metaKey || opening) return
  const key = e.key.toLowerCase()
  if (key === 'escape' && view !== 'hall') go(index, 'hall')
  if (view === 'hall') {
    if (['arrowright', 'd', 'arrowleft', 'a'].includes(key)) {
      e.preventDefault()
      if (!e.repeat) go(index + (['arrowleft', 'a'].includes(key) ? -1 : 1), 'hall')
    }
    if (key === 'm') go(index, 'map')
  }
  if ((key === 'enter' || key === ' ') && !e.target.closest('button,a')) {
    e.preventDefault()
    if (!e.repeat) explore()
  }
})
let touch = null
canvas.onpointerdown = (e) => {
  touch = { x: e.clientX, y: e.clientY, last: e.clientX }
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove = (e) => {
  if (touch && view === 'details') {
    world?.rotate((e.clientX - touch.last) * 0.014)
    touch.last = e.clientX
  } else {
    const hit = world?.aim(e.clientX, e.clientY)
    canvas.style.cursor = hit >= 0 && view !== 'details' ? 'pointer' : 'grab'
  }
}
canvas.onpointercancel = () => {
  touch = null
}
canvas.onpointerup = (e) => {
  if (!touch) return
  const dx = e.clientX - touch.x,
    dy = e.clientY - touch.y
  touch = null
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) && view === 'hall') {
    go(index + (dx < 0 ? 1 : -1), 'hall')
  } else if (Math.hypot(dx, dy) < 12) {
    const hit = world?.aim(e.clientX, e.clientY) ?? -1
    if (hit < 0) return
    if (view === 'map' || (view === 'hall' && index !== hit)) go(hit, 'hall')
    else if (hit === index) explore()
  }
}
canvas.onpointerleave = () => world?.aim(innerWidth / 2, innerHeight / 2)
let lastScroll = -1000
window.addEventListener(
  'wheel',
  (e) => {
    if (dialog.open || view !== 'hall' || e.ctrlKey) return
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
    const now = performance.now()
    if (Math.abs(d) > 12 && now - lastScroll > 900) {
      lastScroll = now
      go(index + Math.sign(d), 'hall')
    }
  },
  { passive: true },
)
function ready() {
  document.body.classList.add('ready')
  $('#loading').setAttribute('aria-hidden', 'true')
}
// Keep navigation and project access available when WebGL is missing or lost.
function fallback() {
  if (document.body.classList.contains('fallback')) return
  document.body.classList.add('fallback')
  const poster = $('#fallback')
  poster.hidden = false
  const update = (i) => {
    poster.style.setProperty('--poster', 'url("stills/' + i + '.jpg")')
    poster.style.setProperty('--portrait', 'url("stills/m' + i + '.jpg")')
  }
  update(index)
  world = {
    go: update,
    reset() {},
    pause() {},
    aim(x) {
      if (view === 'map') return -1
      if (view === 'hall' && innerWidth / innerHeight > 1.25) {
        if (x < innerWidth * 0.24) return mod(index - 1)
        if (x > innerWidth * 0.76) return mod(index + 1)
      }
      return index
    },
    shatter() {},
    rotate() {},
  }
  ready()
}
render()
canvas.addEventListener('webglcontextlost', fallback)
if (canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' })) {
  import('./museum.js')
    .then(({ mount }) => {
      if (document.body.classList.contains('fallback')) return
      world = mount(canvas, index, { open, paused, ready, pins })
      if (view !== 'hall') world.go(index, view)
    })
    .catch((e) => {
      console.error(e)
      fallback()
    })
} else fallback()
