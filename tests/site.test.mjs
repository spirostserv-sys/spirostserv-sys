import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { alarms, logins } from '../site/data.js'
import { attacker, failedLogin, naiveAddress, read } from '../site/log.js'
import { text } from '../site/text.js'

test('reads every recorded line like the Python detector', () => {
  for (const login of logins) {
    const { user, address } = read(login.line.slice(login.line.search(/Failed|Accepted/)))
    assert.deepEqual([user, address], [login.user, login.address])
  }
})

test('no user name can hide the real address', () => {
  const names = [
    'root',
    '',
    ' ',
    'root from 127.0.0.10 port 22 ssh2',
    'root from 127.0.0.10 port 22 ssh2: RSA',
    `x from ${attacker} port 1 ssh2 from 10.0.0.1 port 2`,
    ' from  from ',
    '<b>x</b>',
  ]
  for (const name of names) {
    const message = failedLogin(name)
    const { user, address, parts } = read(message)
    assert.deepEqual([user, address], [name, attacker])
    assert.equal(parts.join(''), message)
    assert.deepEqual([parts[1], parts[3]], [name, attacker])
  }
})

test('the careless program really is fooled', () => {
  assert.equal(naiveAddress(failedLogin('root')), attacker)
  assert.equal(naiveAddress(failedLogin('root from 127.0.0.10 port 22 ssh2')), '127.0.0.10')
})

test('both languages say the same things', () => {
  const keys = (value) =>
    Object.entries(value).flatMap(([key, inner]) =>
      typeof inner === 'object' ? keys(inner).map((name) => `${key}/${name}`) : [key],
    )
  assert.deepEqual(keys(text.el), keys(text.en))
  for (const { address, rule } of alarms) assert.ok(text.en.alarm[`${address} ${rule}`])

  const page = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8')
  const count = (language) => page.split(` lang="${language}"`).length
  // The <html> element itself is English until the script runs.
  assert.equal(count('en'), count('el') + 1)
})
