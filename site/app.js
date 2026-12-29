import { alarms, logins } from './data.js'
import { failedLogin, naiveAddress, read } from './log.js'
import { text } from './text.js'

const $ = (selector) => document.querySelector(selector)
const all = (selector) => [...document.querySelectorAll(selector)]
const EMPLOYEES = ['127.0.0.10', '127.0.0.11']
const ICONS = { ok: 'M3 8.5 6.5 12 13 4.5', fail: 'M4 4l8 8M12 4l-8 8' }

let t
let step = 0
let timer
let answer

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  svg.setAttribute('viewBox', '0 0 16 16')
  svg.setAttribute('aria-hidden', 'true')
  path.setAttribute('d', ICONS[name])
  svg.append(path)
  return svg
}

function meaning(login) {
  const who = t.subject[login.address]
  if (EMPLOYEES.includes(login.address)) return login.ok ? t.ownSuccess(who) : t.ownMistake(who)
  if (login.ok) return t.success(who, login.user)
  return login.user.includes(' from ') ? t.strange(who) : t.failure(who, login.user)
}

function program() {
  if (step === logins.length) return t.end
  const alarm = alarms.findLast(({ after }) => after <= step)
  return alarm ? t.alarm[`${alarm.address} ${alarm.rule}`] : t.quiet
}

/** Writes only what changed, so that a screen reader does not repeat it. */
function write(selector, value) {
  if ($(selector).textContent !== value) $(selector).textContent = value
}

function show() {
  const login = logins[step - 1]
  for (const lane of all('.lane')) {
    const { address } = lane.dataset
    const own = logins.slice(0, step).filter((entry) => entry.address === address)
    const right = own.filter((entry) => entry.ok).length
    const alarm = alarms.findLast((entry) => entry.address === address && entry.after <= step)
    lane.querySelector('.count').textContent = t.count(own.length - right, right)
    lane.querySelector('.badge').textContent = alarm ? t.badge[alarm.rule] : ''
    lane.dataset.alarm = alarm?.rule ?? ''
  }
  all('.mark').forEach((mark) => mark.classList.toggle('seen', mark.dataset.index < step))
  all('.now').forEach((line) => {
    line.hidden = !login
    line.style.left = `${((step - 0.5) / logins.length) * 100}%`
  })

  const range = $('#step')
  range.value = step
  range.setAttribute('aria-valuetext', t.step(step, logins.length))
  write('#position', t.step(step, logins.length))
  write('#line', login ? login.line : '…')
  write('#meaning', login ? meaning(login) : t.waiting)
  write('#program', program())
  $('#program').parentElement.dataset.alarm = alarms.some(({ after }) => after <= step)
  $('#play').textContent = timer ? t.pause : step === 0 ? t.start : step === logins.length ? t.again : t.resume
}

function stop() {
  clearTimeout(timer)
  timer = undefined
}

function next() {
  step += 1
  // An alarm stays long enough to be read.
  const wait = alarms.some(({ after }) => after === step) ? 3800 : 750
  timer = step < logins.length ? setTimeout(next, wait) : undefined
  show()
}

$('#play').addEventListener('click', () => {
  if (timer) {
    stop()
    show()
  } else {
    if (step === logins.length) step = 0
    next()
  }
})

$('#step').addEventListener('input', (event) => {
  stop()
  step = Number(event.target.value)
  show()
})

function mark(element, message) {
  const [before, name, between, address, after] = read(message).parts
  const chosen = Object.assign(document.createElement('mark'), { className: 'chosen', textContent: name })
  const real = Object.assign(document.createElement('mark'), { className: 'real', textContent: address })
  element.replaceChildren(before, chosen, between, real, after)
}

function showAnswer() {
  if (!answer) return
  const right = answer === read(question).address
  write('#verdict', right ? t.right : t.wrong)
  all('[data-answer]').forEach((button) => {
    button.setAttribute('aria-pressed', button.dataset.answer === answer)
  })
  $('#after').hidden = false
  mark($('#question'), question)
}

function tryName() {
  const message = failedLogin($('#name').value)
  mark($('#own'), message)
  $('#naive').textContent = naiveAddress(message)
  $('#careful').textContent = read(message).address
}

function setLanguage(language) {
  t = text[language]
  document.documentElement.lang = language
  document.title = t.title
  all('[data-language]').forEach((button) => {
    button.setAttribute('aria-pressed', button.dataset.language === language)
  })
  $('#checker').href = `https://nis2-iso27001-readiness-checker.vercel.app/?lang=${language}`
  $('#ai-checker').href = `https://eu-ai-act-readiness-checker.vercel.app/?lang=${language}`
  show()
  showAnswer()
}

const forged = logins.find(({ user }) => user.includes(' from '))
const question = forged.line.slice(forged.line.indexOf('Failed'))

for (const lane of all('.lane')) {
  lane.querySelector('.track').append(
    ...logins.flatMap(({ address, ok }, index) => {
      if (address !== lane.dataset.address) return []
      const element = Object.assign(document.createElement('span'), {
        className: `mark ${!ok ? 'fail' : EMPLOYEES.includes(address) ? 'ok' : 'broke-in'}`,
      })
      element.dataset.index = index
      element.style.left = `${((index + 0.5) / logins.length) * 100}%`
      element.append(icon(ok ? 'ok' : 'fail'))
      return element
    }),
    Object.assign(document.createElement('span'), { className: 'now', hidden: true }),
  )
}
$('#step').max = logins.length
$('#question').textContent = question
$('#name').value = forged.user
$('#name').addEventListener('input', tryName)
tryName()

all('[data-answer]').forEach((button) => {
  button.addEventListener('click', () => {
    answer = button.dataset.answer
    showAnswer()
  })
})

all('[data-language]').forEach((button) => {
  button.addEventListener('click', () => {
    setLanguage(button.dataset.language)
    history.replaceState(null, '', `?lang=${button.dataset.language}`)
  })
})

const wanted = new URLSearchParams(location.search).get('lang') ?? navigator.language
setLanguage(wanted.startsWith('el') ? 'el' : 'en')
