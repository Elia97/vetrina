import { describe, expect, it } from 'vitest'

import { describeObject, formDataToValues } from '@/lib/panel/fields'
import { panelSection } from '@/lib/panel/sections'

const hero = panelSection('hero')

describe('describeObject', () => {
  it('ricava dallo schema della hero campi, etichette e vincoli', () => {
    const fields = describeObject(hero.schema)
    expect(fields.map((field) => [field.key, field.kind, field.label, field.required])).toEqual([
      ['section', 'fixed', 'section', true],
      ['eyebrow', 'text', 'Occhiello', false],
      ['title', 'text', 'Titolo', true],
      ['subtitle', 'textarea', 'Sottotitolo', false],
      ['align', 'choice', 'Allineamento', false],
      ['image', 'group', 'Sfondo', false],
      ['buttons', 'list', 'Pulsanti', true],
    ])
    expect(fields.find((field) => field.key === 'title')).toMatchObject({ minLength: 1 })
    expect(fields.find((field) => field.key === 'align')).toMatchObject({ options: ['start', 'center'] })
    expect(fields.find((field) => field.key === 'image')).toMatchObject({
      fields: [{ key: 'src', kind: 'image', label: 'Immagine di sfondo' }],
    })
    expect(fields.find((field) => field.key === 'buttons')).toMatchObject({
      max: 2,
      item: [
        { key: 'label', kind: 'text', label: 'Testo del pulsante' },
        { key: 'url', kind: 'text', label: 'Collegamento' },
      ],
    })
  })
})

describe('formDataToValues', () => {
  it('ricostruisce l’oggetto in ordine di indice, tralasciando i facoltativi vuoti', () => {
    const data = new FormData()
    data.set('content.title', 'Titolo')
    data.set('content.eyebrow', '')
    data.set('content.buttons.1.label', 'Secondo')
    data.set('content.buttons.1.url', '/b')
    data.set('content.buttons.0.label', 'Primo')
    data.set('content.buttons.0.url', '/a')
    data.set('content.image.src', '')
    data.set('sha', 'ignored')
    expect(formDataToValues(describeObject(hero.schema), data)).toEqual({
      section: 'hero',
      title: 'Titolo',
      buttons: [
        { label: 'Primo', url: '/a' },
        { label: 'Secondo', url: '/b' },
      ],
    })
  })

  it('lo stesso schema rifiuta lato server un collegamento javascript:', () => {
    const result = hero.schema.safeParse({
      section: 'hero',
      title: 'Titolo',
      buttons: [{ label: 'X', url: 'javascript:alert(1)' }],
    })
    expect(result.success).toBe(false)
  })
})
