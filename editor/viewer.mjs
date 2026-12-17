import { codeEditor, decorationLayer } from '../src/editor.mjs'
import { contentToBytes, decodeKoi8r } from '../src/encoding.mjs'
import { Decoration, EditorView } from '@codemirror/view'
import { SearchQuery } from '@codemirror/search'
import manifest from '../orca-plugin.json' with { type: 'json' }

document.getElementById('pluginVersion').textContent = 'v' + manifest.version

const viewport = document.getElementById('viewport')
const placeholder = document.getElementById('placeholder')
const meta = document.getElementById('meta')
const search = document.getElementById('q')
const count = document.getElementById('count')
const prev = document.getElementById('prev')
const next = document.getElementById('next')
const clear = document.getElementById('clear')
const toast = document.getElementById('toast')


const matches = decorationLayer()
let editor
let version
let results = []
let active = -1
let toastTimer
let searchTimer

function waitForOrca () {
  return new Promise((resolve, reject) => {
    const started = Date.now()
    const tick = () => {
      if (window.orca) return resolve(window.orca)
      if (Date.now() - started > 5000) return reject(new Error('API Orca не загрузился'))
      setTimeout(tick, 20)
    }
    tick()
  })
}

function formatBytes (value) {
  if (value < 1024) return value + ' \u0411'
  const units = ['\u041a\u0411', '\u041c\u0411', '\u0413\u0411']
  let amount = value
  let unit = -1
  do {
    amount /= 1024
    unit++
  } while (amount >= 1024 && unit < units.length - 1)
  const digits = amount >= 100 ? 0 : amount >= 10 ? 1 : 2
  return amount.toFixed(digits).replace('.', ',') + ' ' + units[unit]
}

function plural (value, one, few, many) {
  const mod10 = value % 10
  const mod100 = value % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}

function showToast (message) {
  toast.textContent = message
  toast.classList.add('show')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => toast.classList.remove('show'), 1600)
}


function move(step) {
  active = results.length ? (active + step + results.length) % results.length : -1
  prev.disabled = next.disabled = !results.length
  clear.hidden = !search.value
  count.textContent = search.value ? (active + 1) + ' / ' + results.length : ''
  if (!editor) return
  const { view } = editor
  matches.set(view, results.map(({ from, to }, index) =>
    Decoration.mark({ class: index === active ? 'match active' : 'match' }).range(from, to)))
  if (active >= 0) view.dispatch({ effects: EditorView.scrollIntoView(results[active].from, { y: 'center' }) })
}

function find() {
  clearTimeout(searchTimer)
  results = []
  active = 0
  if (editor && search.value) {
    const query = new SearchQuery({ search: search.value, literal: true })
    for (const match of query.getCursor(editor.view.state)) {
      results.push(match)
      if (results.length >= 10000) break
    }
  }
  move(0)
}

function showError(error) {
  meta.textContent = ''
  placeholder.hidden = false
  placeholder.classList.add('error')
  placeholder.textContent = error.message
}

function showDocument(doc) {
  if (!doc || version === doc.version) return
  version = doc.version
  editor?.destroy()
  editor = null
  try {
    const bytes = contentToBytes(doc.content)
    const raw = decodeKoi8r(bytes)
    const rows = raw.split(/\r\n?|\n/, 500001)
    const truncated = rows.length > 500000
    if (truncated) rows.pop()
    let clipped = false
    for (let i = 0; i < rows.length; i++) {
      if (rows[i].length > 50000) {
        rows[i] = rows[i].slice(0, 50000) + '…'
        clipped = true
      }
    }
    const parts = [formatBytes(bytes.length), rows.length + ' ' + plural(rows.length, 'строка', 'строки', 'строк')]
    if (doc.fileType) parts.push('.' + doc.fileType)
    if (truncated) parts.push('первые 500 000 строк')
    if (clipped) parts.push('длинные строки сокращены')
    meta.textContent = meta.title = parts.join(' · ')
    placeholder.classList.remove('error')
    placeholder.hidden = Boolean(raw)
    placeholder.textContent = 'Файл пуст'
    if (raw) editor = codeEditor(viewport, {
      text: rows.join('\n'), file: doc.fileType || '', label: 'KOI8-R',
      ownSearch: true, extra: [matches.field]
    })
  } catch (error) {
    showError(error)
  }
  find()
}

search.addEventListener('input', () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(find, 100)
})
function reset() {
  search.value = ''
  find()
  search.focus()
}
prev.onclick = () => move(-1)
next.onclick = () => move(1)
clear.onclick = reset
window.addEventListener('keydown', event => {
  const mod = event.ctrlKey || event.metaKey
  if (mod && event.code === 'KeyF') {
    search.focus()
    search.select()
  } else if (mod && event.code === 'KeyS') {
    showToast('Файл открыт только для чтения')
  } else if (event.key === 'F3' || (event.target === search && event.key === 'Enter')) {
    if (!search.value) search.focus()
    else move(event.shiftKey ? -1 : 1)
  } else if (event.target === search && event.key === 'Escape') reset()
  else return
  event.preventDefault()
  event.stopPropagation()
}, true)

const file = document.getElementById('file')
const choose = document.getElementById('choose')
choose.onclick = () => file.click()
meta.textContent = ''
placeholder.textContent = 'Выберите файл в кодировке KOI8-R'
file.onchange = async () => {
  const selected = file.files[0]
  if (!selected) return
  file.value = ''
  choose.disabled = true
  try {
    if (selected.size > 64 * 1024 * 1024) throw new Error('Файл больше допустимых 64 МиБ')
    const bytes = await selected.arrayBuffer()
    showDocument({
      version: (version ?? 0) + 1, fileType: selected.name.split('.').pop(),
      content: { kind: 'bytes', bytes }
    })
    choose.textContent = selected.name
  } catch (error) {
    editor?.destroy()
    editor = null
    showError(error)
  } finally {
    choose.disabled = false
  }
}

waitForOrca().then(async api => {
  if (!api.document) return
  function receive(doc) {
    if (!doc?.content) return
    choose.hidden = true
    showDocument(doc)
  }
  api.document.onDidChange(receive)
  const doc = await api.document.get()
  if (version === undefined) receive(doc)
}).catch(showError)
