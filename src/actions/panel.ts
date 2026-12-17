// biome-ignore lint/style/noRestrictedImports: defineSafeAction accetta solo JSON con la lingua, e il pannello invia un FormData
import { ActionError, defineAction, isActionError } from 'astro:actions'
import { z } from 'astro/zod'

import { StaleShaError } from '@/lib/panel/content-file'
import { describeObject, formDataToValues } from '@/lib/panel/fields'
import { isSectionId, panelSection } from '@/lib/panel/sections'
import { resolveStore } from '@/lib/panel/store'
import { rewriteYaml } from '@/lib/panel/yaml-document'

function storeFor(headers: Headers) {
  const store = resolveStore(headers)
  if (!store) throw new ActionError({ code: 'FORBIDDEN', message: 'Il pannello non è attivo qui.' })
  return store
}

export async function saveSection(data: FormData, headers: Headers) {
  const store = storeFor(headers)
  const id = data.get('section')
  const baseSha = data.get('sha')
  if (!isSectionId(id) || typeof baseSha !== 'string') {
    throw new ActionError({ code: 'BAD_REQUEST', message: 'Sezione o versione mancante.' })
  }
  const { file, schema } = panelSection(id)
  const values = formDataToValues(describeObject(schema), data)
  const parsed = schema.safeParse(values)
  if (!parsed.success) throw new ActionError({ code: 'BAD_REQUEST', message: z.prettifyError(parsed.error) })

  const current = await store.read(file)
  const text = rewriteYaml(current.text, values as Parameters<typeof rewriteYaml>[1])
  if (text === current.text && current.sha === baseSha) return { sha: current.sha, changed: false }
  try {
    const saved = await store.write(file, text, baseSha, `fix(content): ${id} aggiornata dal pannello`)
    return { sha: saved.sha, changed: true }
  } catch (error) {
    if (!(error instanceof StaleShaError)) throw error
    throw new ActionError({
      code: 'CONFLICT',
      message: 'Il contenuto è cambiato da quando hai aperto la pagina: ricaricala e rifai la modifica.',
    })
  }
}

async function publishContent(headers: Headers) {
  const store = storeFor(headers)
  if (!store.publish) throw new ActionError({ code: 'BAD_REQUEST', message: 'In locale non si pubblica.' })
  return store.publish()
}

function guarded<T>(scope: string, run: () => Promise<T>): Promise<T> {
  return run().catch((error: unknown) => {
    if (isActionError(error)) throw error
    console.error(`[panel:${scope}] unhandled error:`, error)
    throw new ActionError({ code: 'INTERNAL_SERVER_ERROR', message: 'Qualcosa non ha funzionato: riprova.' })
  })
}

export const panel = {
  save: defineAction({
    accept: 'form',
    handler: (data, context) => guarded('save', () => saveSection(data, context.request.headers)),
  }),
  publish: defineAction({
    accept: 'form',
    handler: (_data, context) => guarded('publish', () => publishContent(context.request.headers)),
  }),
}
