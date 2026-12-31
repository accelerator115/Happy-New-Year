const MAX_NAME = 24
const MAX_MESSAGE = 100

function clean(text, max) {
  return Array.from(text.trim()).slice(0, max).join('')
}

export function normalizeBlessing(name, message) {
  return { name: clean(name, MAX_NAME), message: clean(message, MAX_MESSAGE) }
}

export function readBlessing(url) {
  const params = new window.URL(url).searchParams
  if (params.getAll('wish').length !== 1 || params.getAll('from').length > 1) return null
  const blessing = normalizeBlessing(params.get('from') || '', params.get('wish'))
  return blessing.message ? blessing : null
}

export function makeBlessingLink(url, name, message) {
  const blessing = normalizeBlessing(name, message)
  if (!blessing.message) return ''
  const link = new window.URL(url)
  link.search = ''
  link.hash = ''
  link.searchParams.set('wish', blessing.message)
  if (blessing.name) link.searchParams.set('from', blessing.name)
  return link.href
}
