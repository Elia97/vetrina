import { createHash } from 'node:crypto'

export interface StoredFile {
  text: string
  sha: string
}

export interface ContentStore {
  mode: 'local' | 'github'
  read(path: string): Promise<StoredFile>
  write(path: string, text: string, baseSha: string, message: string): Promise<StoredFile>
  publish?(): Promise<{ url: string; number: number; autoMerge: boolean }>
}

export class StaleShaError extends Error {}

export function gitBlobSha(text: string): string {
  const bytes = Buffer.from(text, 'utf8')
  return createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex')
}
