import type { SchemaContext } from 'astro:content'
import { z } from 'astro/zod'

import { heroSectionSchema } from '@/lib/schemas/homepage/hero'

// Nel pannello un'immagine è il percorso scritto nel YAML: `image()` del content layer la
// risolverebbe in un asset, e qui serve il valore da riscrivere.
const panelContext = { image: () => z.string().min(1) } as unknown as SchemaContext

const SECTIONS = {
  hero: { title: 'Homepage · Hero', file: 'src/content/homepage/hero.yml', schema: heroSectionSchema(panelContext) },
}

export type SectionId = keyof typeof SECTIONS

export function isSectionId(value: unknown): value is SectionId {
  return typeof value === 'string' && Object.hasOwn(SECTIONS, value)
}

export function panelSection(id: SectionId) {
  return SECTIONS[id]
}
