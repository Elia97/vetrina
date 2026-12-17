import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'

import { rewriteYaml, roundTrip } from '@/lib/panel/yaml-document'

const hero = readFileSync('src/content/homepage/hero.yml', 'utf8')

const commented = `# Sezione principale della homepage
section: hero
eyebrow: Eyebrow # sopra il titolo
title: "Titolo fra virgolette"

# I pulsanti, al massimo due
buttons:
  - label: Primo   # il principale
    url: /contatti
  - label: Secondo
    url: '#servizi'
`

describe('rewriteYaml', () => {
  it('lascia il file identico byte per byte quando i valori non cambiano', () => {
    for (const source of [hero, commented]) {
      expect(rewriteYaml(source, parse(source))).toBe(source)
    }
  })

  it('il solo giro di parse e toString della libreria conserva la hero ma non gli spazi prima di un commento', () => {
    expect(roundTrip(hero)).toBe(hero)
    expect(roundTrip(commented)).not.toBe(commented)
  })

  it('cambia soltanto la riga del valore modificato, commenti e virgolette compresi', () => {
    const next = parse(commented)
    next.title = 'Titolo nuovo'
    const out = rewriteYaml(commented, next)
    const changed = out.split('\n').filter((line, index) => line !== commented.split('\n')[index])
    expect(changed).toEqual(['title: "Titolo nuovo"'])
  })

  it('aggiunge, toglie e riordina gli elementi di una lista', () => {
    const next = parse(commented)
    next.buttons = [next.buttons[1], { label: 'Terzo', url: '/chi-siamo' }]
    const out = parse(rewriteYaml(commented, next))
    expect(out.buttons).toEqual([
      { label: 'Secondo', url: '#servizi' },
      { label: 'Terzo', url: '/chi-siamo' },
    ])
  })

  it('togliendo il primo elemento il secondo tiene il suo stile, senza ereditare le virgolette', () => {
    const next = parse(commented)
    next.buttons = [next.buttons[1]]
    expect(rewriteYaml(commented, next)).toContain("url: '#servizi'")
    const back = parse(hero)
    expect(
      rewriteYaml(rewriteYaml(hero, { ...back, buttons: [{ label: 'Nuovo', url: '#a' }, ...back.buttons] }), back),
    ).toBe(hero)
  })

  it('toglie una chiave facoltativa svuotata e non aggiunge una lista vuota', () => {
    const next = parse(commented)
    delete next.eyebrow
    const without = parse(hero)
    delete without.buttons
    expect(parse(rewriteYaml(commented, next))).not.toHaveProperty('eyebrow')
    expect(rewriteYaml(hero.replace(/buttons:[\s\S]*$/, ''), { ...without, buttons: [] })).not.toContain('buttons')
  })
})
