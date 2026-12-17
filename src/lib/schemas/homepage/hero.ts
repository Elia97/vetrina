import type { SchemaContext } from 'astro:content'
import { z } from 'astro/zod'

import { backgroundSchema, ctaSchema } from '../common'

export function heroSectionSchema({ image }: SchemaContext) {
  return z.strictObject({
    section: z.literal('hero'),
    eyebrow: z.string().meta({ label: 'Occhiello' }).optional(),
    title: z.string().min(1).meta({ label: 'Titolo' }),
    subtitle: z.string().meta({ label: 'Sottotitolo', widget: 'textarea' }).optional(),
    align: z.enum(['start', 'center']).meta({ label: 'Allineamento' }).optional(),
    image: backgroundSchema(image).meta({ label: 'Sfondo' }).optional(),
    buttons: z.array(ctaSchema).max(2).meta({ label: 'Pulsanti' }).default([]),
  })
}

export type HeroSection = z.infer<ReturnType<typeof heroSectionSchema>>
