/** Check every public content field translated by lib/content. */
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const ts = require('typescript')

const root = path.resolve(__dirname, '..')
const read = (name) => JSON.parse(fs.readFileSync(path.join(root, 'content', name), 'utf8'))
const loadTs = (name) => {
  const source = fs.readFileSync(path.join(root, 'content', name), 'utf8')
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText
  const exports = {}
  vm.runInNewContext(compiled, { exports })
  return exports
}

const source = new Set()
const add = (value) => { if (typeof value === 'string' && value.trim()) source.add(value) }
const list = (values) => values.forEach(add)

for (const tour of read('tours.json')) {
  ;['title', 'duration', 'teaser', 'departure', 'group'].forEach((key) => add(tour[key]))
  ;['overview', 'highlights', 'included', 'excluded', 'notes'].forEach((key) => list(tour[key]))
  for (const step of tour.itinerary) { add(step.title); list(step.paragraphs); add(step.overnight) }
  if (tour.price) {
    add(tour.price.basis)
    for (const item of [...(tour.price.tiers ?? []), ...(tour.price.extras ?? [])]) add(item.label)
  }
}
for (const place of read('places.json')) { add(place.title); list(place.body) }
for (const region of loadTs('regions.ts').regions) list(region.intro)
for (const activity of read('activities.json')) { add(activity.title); add(activity.summary); list(activity.body) }
for (const site of read('unesco.json')) { add(site.title); add(site.summary); list(site.body) }
for (const post of read('blog.json')) {
  add(post.title); add(post.excerpt)
  for (const block of post.blocks) if (block.type !== 'img') add(block.text)
}
const pages = loadTs('pages.ts')
const visit = (value, key) => {
  if (typeof value === 'string') { if (!['id', 'image', 'value', 'href'].includes(key)) add(value) }
  else if (Array.isArray(value)) value.forEach((item) => visit(item))
  else if (value && typeof value === 'object') Object.entries(value).forEach(([k, item]) => visit(item, k))
}
;['about', 'aboutEthiopia', 'familyTrip', 'terms'].forEach((key) => visit(pages[key]))

const missing = {}
const messageKeys = (value, prefix = '') => Object.entries(value).flatMap(([key, item]) =>
  item && typeof item === 'object' ? messageKeys(item, `${prefix}${key}.`) : [`${prefix}${key}`],
)
const englishMessageKeys = messageKeys(JSON.parse(fs.readFileSync(path.join(root, 'messages/en.json'), 'utf8')))
const missingMessages = {}
for (const locale of ['fr', 'de', 'it', 'es']) {
  const dictionary = read(`i18n/${locale}.json`)
  missing[locale] = [...source].filter((text) => !Object.hasOwn(dictionary, text))
  const messages = JSON.parse(fs.readFileSync(path.join(root, `messages/${locale}.json`), 'utf8'))
  const keys = new Set(messageKeys(messages))
  missingMessages[locale] = englishMessageKeys.filter((key) => !keys.has(key))
}
if (process.argv.includes('--json')) {
  process.stdout.write(`${JSON.stringify(missing)}\n`)
} else {
  for (const [locale, entries] of Object.entries(missing)) {
    console.log(`${locale}: ${entries.length} missing content strings of ${source.size}; ${missingMessages[locale].length} missing UI messages`)
    for (const key of missingMessages[locale]) console.log(`  message: ${key}`)
  }
  if (Object.values(missing).some((entries) => entries.length) || Object.values(missingMessages).some((entries) => entries.length)) process.exitCode = 1
}
