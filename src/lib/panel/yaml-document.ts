import { Document, isMap, isScalar, isSeq, parseDocument, type Scalar, type YAMLMap, type YAMLSeq } from 'yaml'

type Plain = string | number | boolean | null | Plain[] | { [key: string]: Plain }

function isRecord(value: unknown): value is Record<string, Plain> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

interface Sync {
  doc: Document
  changed: boolean
  structural: boolean
  edits: Scalar[]
}

const INLINE_TYPES = new Set(['PLAIN', 'QUOTE_SINGLE', 'QUOTE_DOUBLE'])

function syncValue(state: Sync, node: unknown, next: Plain): unknown {
  if (isScalar(node) && !isRecord(next) && !Array.isArray(next)) {
    if (node.value !== next) {
      node.value = next
      state.changed = true
      if (node.range && INLINE_TYPES.has(node.type ?? '')) state.edits.push(node)
      else state.structural = true
    }
    return node
  }
  if (isMap(node) && isRecord(next)) {
    syncMap(state, node, next)
    return node
  }
  if (isSeq(node) && Array.isArray(next)) {
    syncSeq(state, node, next)
    return node
  }
  state.changed = true
  state.structural = true
  return state.doc.createNode(next)
}

function syncMap(state: Sync, map: YAMLMap, next: Record<string, Plain>): void {
  for (const pair of [...map.items]) {
    const key = isScalar(pair.key) ? String(pair.key.value) : String(pair.key)
    if (!(key in next)) {
      map.delete(key)
      state.changed = true
      state.structural = true
    }
  }
  for (const [key, value] of Object.entries(next)) {
    const current = map.get(key, true)
    if (current === undefined) {
      if (Array.isArray(value) && value.length === 0) continue
      map.set(key, state.doc.createNode(value))
      state.changed = true
      state.structural = true
      continue
    }
    const synced = syncValue(state, current, value)
    if (synced !== current) map.set(key, synced)
  }
}

function sameValue(node: unknown, value: Plain): boolean {
  const plain = isScalar(node) || isMap(node) || isSeq(node) ? node.toJSON() : node
  return JSON.stringify(plain) === JSON.stringify(value)
}

// Un elemento uguale a uno esistente ne riusa il nodo, con commenti e virgolette: allineare per
// posizione darebbe all'elemento spostato lo stile di quello che c'era prima al suo posto.
function syncSeq(state: Sync, seq: YAMLSeq, next: Plain[]): void {
  const unused = [...seq.items]
  const matched = next.map((value) => {
    const index = unused.findIndex((node) => sameValue(node, value))
    return index === -1 ? undefined : unused.splice(index, 1)[0]
  })
  const items = next.map((value, index) => {
    const node = matched[index] ?? unused.shift()
    if (node === undefined) {
      state.structural = true
      return state.doc.createNode(value)
    }
    return syncValue(state, node, value)
  })
  if (items.length !== seq.items.length || items.some((node, index) => node !== seq.items[index])) {
    state.changed = true
    state.structural = true
  }
  seq.items = items
}

function renderInline(node: Scalar): string | undefined {
  const rendered = new Document(node).toString().replace(/\n$/, '')
  return rendered.includes('\n') ? undefined : rendered
}

function patchScalars(source: string, edits: Scalar[]): string | undefined {
  let out = source
  for (const node of [...edits].sort((a, b) => (b.range?.[0] ?? 0) - (a.range?.[0] ?? 0))) {
    const rendered = renderInline(node)
    if (rendered === undefined || node.range === undefined || node.range === null) return undefined
    out = out.slice(0, node.range[0]) + rendered + out.slice(node.range[1])
  }
  return out
}

// `doc.toString()` normalizza gli spazi prima di un commento in coda alla riga (yaml 2.9.1):
// un valore cambiato si sostituisce nel testo originale, al suo intervallo.
export function rewriteYaml(source: string, next: Record<string, Plain>): string {
  const doc = parseDocument(source)
  if (!isMap(doc.contents)) throw new Error('panel: a content file must hold a YAML mapping')
  const state: Sync = { doc, changed: false, structural: false, edits: [] }
  syncMap(state, doc.contents, next)
  if (!state.changed) return source
  if (!state.structural) return patchScalars(source, state.edits) ?? doc.toString()
  return doc.toString()
}

export function roundTrip(source: string): string {
  return parseDocument(source).toString()
}
