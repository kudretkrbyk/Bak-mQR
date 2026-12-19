import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from '@jest/globals'

import { resolveLocalSttPython } from '../config/env.js'

describe('resolveLocalSttPython', () => {
  it('prefers the project-local venv when it exists', () => {
    const expected = join(process.cwd(), 'local-stt', '.venv', 'bin', 'python')

    expect(existsSync(expected)).toBe(true)
    expect(resolveLocalSttPython()).toBe(expected)
  })
})
