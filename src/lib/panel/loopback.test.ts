import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

import { gitBlobSha } from '@/lib/panel/content-file'
import { isDirectLocalRequest } from '@/lib/panel/loopback'

describe('isDirectLocalRequest', () => {
  it('ammette solo un host di loopback senza X-Forwarded-For', () => {
    expect(isDirectLocalRequest(new Headers({ host: 'localhost:4321' }))).toBe(true)
    expect(isDirectLocalRequest(new Headers({ host: '[::1]:4321' }))).toBe(true)
    expect(isDirectLocalRequest(new Headers({ host: 'localhost:4321', 'x-forwarded-for': '1.2.3.4' }))).toBe(false)
    expect(isDirectLocalRequest(new Headers({ host: 'sito.example' }))).toBe(false)
    expect(isDirectLocalRequest(new Headers())).toBe(false)
  })
})

describe('gitBlobSha', () => {
  it('coincide con lo SHA del blob di git, quello che la Contents API di GitHub confronta', () => {
    expect(gitBlobSha(readFileSync('src/content/homepage/hero.yml', 'utf8'))).toBe(
      '670fc3844b6ff95c5e74a80b14766157cbf1e5c4',
    )
  })
})
