import assert from 'node:assert/strict'
import { test } from 'node:test'
import { prepareUserUpdate } from './userUpdate.js'

const user = { id: 30, country_code: '+65', email: 'user@example.com', phone: null, role: 'CUSTOMER' }

test('password reset retains the country code required by backend normalization', () => {
  const payload = prepareUserUpdate({ ...user, password_hash: 'example-new-password' }, user)
  assert.deepEqual(payload, { country_code: '+65', password_hash: 'example-new-password' })
  const normalizedCountry = `+${String(payload.country_code || '').replace(/\D/g, '')}`
  assert.match(normalizedCountry, /^\+[1-9][0-9]{0,3}$/)
})

test('blank password is omitted while profile edits are retained', () => {
  assert.deepEqual(prepareUserUpdate({ ...user, password_hash: '', phone: '+6591234567' }, user), {
    country_code: '+65', phone: '+6591234567',
  })
})

test('partial input falls back to the existing country code', () => {
  assert.equal(prepareUserUpdate({ password_hash: 'example-new-password' }, user).country_code, '+65')
})

test('an edited country code takes precedence', () => {
  assert.equal(prepareUserUpdate({ ...user, country_code: '+91' }, user).country_code, '+91')
})
