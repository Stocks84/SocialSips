import { describe, it, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { contactEmail } from './legal.ts'

const KEY = 'NEXT_PUBLIC_CONTACT_EMAIL'
const previous = process.env[KEY]

afterEach(() => {
  if (previous === undefined) delete process.env[KEY]
  else process.env[KEY] = previous
})

describe('contactEmail', () => {
  it('returns a trimmed address when the env var is set', () => {
    process.env[KEY] = '  hello@social-sips.app  '
    assert.equal(contactEmail(), 'hello@social-sips.app')
  })

  it('returns null when the env var is missing or blank, so pages can fall back', () => {
    delete process.env[KEY]
    assert.equal(contactEmail(), null)
    process.env[KEY] = ''
    assert.equal(contactEmail(), null)
    process.env[KEY] = '   '
    assert.equal(contactEmail(), null)
  })
})
