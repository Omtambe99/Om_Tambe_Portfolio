const menu = document.querySelector('nav button[aria-controls]')
const links = [...document.querySelectorAll('#links a')]
const sections = links.map(link => document.querySelector(link.hash))
const motion = matchMedia('(prefers-reduced-motion: reduce)')

function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  menu.textContent = open ? 'Close' : 'Menu'
}

menu.hidden = false
menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true'))
document.addEventListener('click', event => {
  if (event.target !== menu) toggleMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false)
    menu.focus()
  }
})

function highlight() {
  const end = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2
  const current = end ? sections.at(-1) : sections.filter(section => section.getBoundingClientRect().top <= 120).at(-1)
  links.forEach((link, i) => {
    if (sections[i] === current) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  })
}
highlight()
window.addEventListener('scroll', highlight, { passive: true })

if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      reveal.unobserve(entry.target)
      if (!motion.matches) entry.target.animate([
        { opacity: 0.25, transform: 'translateY(16px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 450, easing: 'ease-out' })
    }
  })
  document.querySelectorAll('details, .bio, h3, dl, .skills article, footer h2').forEach(el => reveal.observe(el))
}

const filters = document.querySelector('.filters')
const projects = [...document.querySelectorAll('details[data-group]')]
for (const [key, title] of Object.entries({all:'All', ai:'AI & ML', backend:'Backend', web:'Web', simulation:'Simulation'})) {
  const button = document.createElement('button')
  button.textContent = title
  button.setAttribute('aria-pressed', String(key === 'all'))
  button.addEventListener('click', () => {
    for (const b of filters.children) b.setAttribute('aria-pressed', String(b === button))
    for (const project of projects) {
      project.hidden = key !== 'all' && !project.dataset.group.split(' ').includes(key)
      if (!project.hidden && !motion.matches) project.animate([{opacity:.4},{opacity:1}], {duration:240})
    }
    highlight()
  })
  filters.append(button)
}
filters.hidden = false

const art = document.querySelector('.art')
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    art.classList.toggle('offscreen', !entry.isIntersecting)
  }).observe(art)
}

const game = document.querySelector('dialog')
const serve = document.querySelector('.serve')
const court = game.querySelector('.court')
const ball = court.querySelector('.volleyball')
const [score, rally, record] = game.querySelectorAll('.score b')
const hint = game.querySelector('.hint')
let frame, last, points, hits, x, y, vx, vy, angle, playing
let best = 0
try { best = Number(localStorage.getItem('om-rally')) || 0 } catch {}

function drawBall() {
  ball.style.left = x * 100 + '%'
  ball.style.top = y * 100 + '%'
  ball.style.transform = motion.matches ? '' : 'rotate(' + angle + 'deg)'
  court.classList.toggle('ready', vy > 0 && y >= .68 && y <= .87)
}

function resetGame() {
  cancelAnimationFrame(frame)
  playing = false
  points = hits = angle = vy = 0
  x = .5
  y = .78
  vx = .36
  score.textContent = rally.textContent = 0
  record.textContent = best
  hint.textContent = 'Tap to serve'
  drawBall()
}

function bounce(now) {
  const dt = Math.min(.05, Math.max(0, (now - last) / 1000))
  last = now
  const gravity = 2.7 + Math.min(hits, 16) * .085
  y += vy * dt + gravity * dt * dt / 2
  vy += gravity * dt
  x += vx * dt
  if (x < .15 || x > .85) {
    vx *= -1
    x = Math.max(.15, Math.min(.85, x))
  }
  angle += vx * dt * 460
  if (y >= .92) {
    playing = false
    y = .92
    hint.textContent = 'Ball down! Tap to play again.'
  } else frame = requestAnimationFrame(bounce)
  drawBall()
}

court.addEventListener('click', () => {
  if (!playing) {
    resetGame()
    playing = true
    last = performance.now()
    frame = requestAnimationFrame(bounce)
    hint.textContent = 'Hit on the way down!'
  } else {
    if (vy <= 0) return
    if (y < .4) {
      hint.textContent = 'Wait a little longer…'
      return
    }
    const bonus = y >= .68 && y <= .87
    points += bonus ? 3 : 1
    score.textContent = points
    rally.textContent = ++hits
    hint.textContent = bonus ? 'Perfect! +3' : 'Nice save! +1'
    if (points > best) {
      record.textContent = best = points
      try { localStorage.setItem('om-rally', best) } catch {}
    }
    vx = (x > .5 ? -1 : 1) * (.32 + .06 * (hits % 4))
  }
  const gravity = 2.7 + Math.min(hits, 16) * .085
  vy = -Math.sqrt(2 * gravity * (y - .14))
  drawBall()
})
serve.hidden = false
serve.addEventListener('click', () => {
  resetGame()
  game.showModal()
  court.focus()
})
game.addEventListener('close', resetGame)

function setupDeck(contests) {
  const deck = contests.querySelector('.contest-deck')
  const controls = contests.querySelector('.contest-controls')
  const cards = [...deck.children]
  const compact = matchMedia('(max-width:750px)')
  const tip = controls.querySelector('.drag-tip')
  let drag = null

  function describeCard() {
    const card = deck.firstElementChild
    const position = (cards.indexOf(card) + 1) + ' / ' + cards.length
    const count = cards.length > 3 ? position + '  ' : ''
    tip.textContent = compact.matches ? position + '  Swipe' : count + 'Drag to cycle'
    contests.querySelector('.contest-status').textContent = card.querySelector('h4').textContent + ', ' + position
  }

  function cycle(direction) {
    const focus = deck.contains(document.activeElement)
    const positions = cards.map(card => card.getBoundingClientRect().left)
    if (direction > 0) deck.append(deck.firstElementChild)
    else deck.prepend(deck.lastElementChild)
    if (focus) (deck.firstElementChild.querySelector('a') || controls.querySelector('button')).focus({preventScroll:true})
    describeCard()
    if (motion.matches) return
    cards.forEach((card, i) => {
      if (!card.offsetWidth) return
      card.getAnimations().forEach(animation => animation.cancel())
      const dx = positions[i] - card.getBoundingClientRect().left
      const wrap = !positions[i] || compact.matches || Math.abs(dx) > card.offsetWidth * 1.5
      card.animate([
        {transform:'translateX(' + (wrap ? direction * 28 : dx) + 'px)', opacity:wrap ? 0 : 1},
        {transform:'translateX(0)', opacity:1}
      ], {duration:320, easing:'cubic-bezier(.2,.7,.2,1)'})
    })
  }

  controls.hidden = false
  contests.classList.add('ready')
  controls.querySelector('button').addEventListener('click', () => cycle(-1))
  controls.lastElementChild.addEventListener('click', () => cycle(1))
  contests.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || !['ArrowLeft','ArrowRight'].includes(event.key)) return
    event.preventDefault()
    cycle(event.key === 'ArrowRight' ? 1 : -1)
  })
  compact.addEventListener('change', describeCard)
  describeCard()

  deck.addEventListener('pointerdown', event => {
    const card = event.target.closest('.contest-card')
    if (!card || drag || event.button !== 0 || event.target.closest('a')) return
    card.setPointerCapture(event.pointerId)
    drag = {card, id:event.pointerId, start:event.clientX}
    card.classList.add('dragging')
  })
  deck.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId || motion.matches) return
    const dx = Math.min(36, Math.max(-36, (event.clientX - drag.start) * .55))
    drag.card.style.transform = 'translateX(' + dx + 'px) rotate(' + dx / 10 + 'deg)'
  })
  function finishDrag(event) {
    if (drag?.id !== event.pointerId) return
    const {card, start} = drag
    drag = null
    card.classList.remove('dragging')
    card.style.transform = ''
    const dx = event.clientX - start
    if (event.type === 'pointerup' && Math.abs(dx) > 34) cycle(dx < 0 ? 1 : -1)
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) deck.addEventListener(type, finishDrag)
}

document.querySelectorAll('.contests').forEach(setupDeck)

const rail = document.querySelector('.award-index ol')
const markers = [...rail.querySelectorAll('a')]
const awards = markers.map(marker => document.querySelector(marker.hash))
let selected = -1
let scheduled = false

function trackAwards() {
  scheduled = false
  const centers = awards.map(card => {
    const rect = card.getBoundingClientRect()
    return rect.top + rect.height / 2
  })
  const target = rail.offsetHeight ? Math.min(350, Math.max(230, innerHeight * .38)) : (innerHeight + 84) / 2
  const index = centers.reduce((best, y, i) =>
    Math.abs(y - target) < Math.abs(centers[best] - target) ? i : best, 0)
  if (selected === index) return
  selected = index
  markers.forEach((marker, i) => {
    marker.classList.toggle('past', i < index)
    if (i === index) marker.setAttribute('aria-current', 'step')
    else marker.removeAttribute('aria-current')
    awards[i].classList.toggle('current', i === index)
  })
  const center = marker => marker.offsetTop + marker.offsetHeight / 2
  const start = center(markers[0])
  const distance = center(markers.at(-1)) - start
  rail.style.setProperty('--start', start + 'px')
  rail.style.setProperty('--rail', distance + 'px')
  rail.style.setProperty('--progress', distance ? (center(markers[index]) - start) / distance : 0)
}

function queueAwards() {
  if (scheduled) return
  scheduled = true
  requestAnimationFrame(trackAwards)
}

window.addEventListener('scroll', queueAwards, {passive:true})
window.addEventListener('resize', () => {
  selected = -1
  queueAwards()
})
new ResizeObserver(queueAwards).observe(document.querySelector('main'))
trackAwards()

const titles = ['Software Engineer', 'AI Engineer', 'Backend Engineer', 'Full Stack Developer']
const roleLine = document.querySelector('.role-line')
const titleText = roleLine.querySelector('span')
const pauseRole = roleLine.querySelector('button')
let roleIndex = 0
let roleTimer
let paused = false

function animateRole(erasing) {
  const current = titles[roleIndex]
  const length = titleText.textContent.length
  if (erasing && length === 0) {
    roleIndex = (roleIndex + 1) % titles.length
    roleLine.dataset.role = roleIndex
    roleTimer = setTimeout(animateRole, 170, false)
    return
  }
  titleText.textContent = current.slice(0, length + (erasing ? -1 : 1))
  const done = titleText.textContent === current
  roleTimer = setTimeout(animateRole, done ? 2200 : erasing ? 43 : 86, done || erasing)
}

function syncRole() {
  clearTimeout(roleTimer)
  if (motion.matches) roleIndex = 0
  roleLine.dataset.role = roleIndex
  titleText.textContent = titles[roleIndex]
  pauseRole.hidden = motion.matches
  pauseRole.title = paused ? 'Resume intro animations' : 'Pause intro animations'
  pauseRole.setAttribute('aria-label', pauseRole.title)
  art.classList.toggle('paused', paused)
  roleLine.classList.toggle('paused', paused || motion.matches)
  if (!paused && !motion.matches && !document.hidden) roleTimer = setTimeout(animateRole, 2200, true)
}
pauseRole.addEventListener('click', () => {
  paused = !paused
  syncRole()
})
motion.addEventListener('change', syncRole)
document.addEventListener('visibilitychange', syncRole)
syncRole()


const root = document.documentElement
const themeToggle = document.querySelector('.theme-toggle')
let themeTransition

function setTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light'
  themeToggle.setAttribute('aria-pressed', String(dark))
  themeToggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode'
}

setTheme(root.dataset.theme === 'dark')
themeToggle.hidden = false


themeToggle.addEventListener('click', () => {
  const dark = root.dataset.theme !== 'dark'
  try { localStorage.setItem('om-theme', dark ? 'dark' : 'light') } catch {}
  if (motion.matches || !document.startViewTransition) {
    setTheme(dark)
    return
  }
  themeTransition?.skipTransition()
  const rect = themeToggle.getBoundingClientRect()
  const x = rect.left + rect.width / 2
  const y = rect.top + rect.height / 2
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  root.style.setProperty('--theme-origin', x + 'px ' + y + 'px')
  root.style.setProperty('--theme-radius', Math.ceil(radius) + 'px')
  themeTransition = document.startViewTransition(() => setTheme(dark))
  themeTransition.finished.then(() => {
    if (root.dataset.theme === (dark ? 'dark' : 'light')) themeTransition = null
  })
})
