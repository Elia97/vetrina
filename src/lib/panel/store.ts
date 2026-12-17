import { readFile, writeFile } from 'node:fs/promises'
import process from 'node:process'

import { type ContentStore, gitBlobSha, StaleShaError } from '@/lib/panel/content-file'
import { createGitHubStore, readGitHubConfig } from '@/lib/panel/github'
import { isDirectLocalRequest } from '@/lib/panel/loopback'

const localStore: ContentStore = {
  mode: 'local',
  async read(path) {
    const text = await readFile(path, 'utf8')
    return { text, sha: gitBlobSha(text) }
  },
  async write(path, text, baseSha) {
    const current = await readFile(path, 'utf8')
    if (gitBlobSha(current) !== baseSha) throw new StaleShaError(path)
    await writeFile(path, text, 'utf8')
    return { text, sha: gitBlobSha(text) }
  },
}

export function resolveStore(headers: Headers): ContentStore | undefined {
  const github = readGitHubConfig(process.env)
  if (github) return createGitHubStore(github)
  if (import.meta.env.DEV && isDirectLocalRequest(headers)) return localStore
  return undefined
}
