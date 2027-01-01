import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync, readdirSync} from 'node:fs'
import {resolve, dirname} from 'node:path'

const read = file => readFileSync(file, 'utf8')
const example = 'examples/hyperbase/notebook/backstage/runtime'
for (const name of readdirSync('skills')) {
  test('portable guide ' + name, () => {
    const file = 'skills/' + name + '/SKILL.md'
    const source = read(file)
    assert.equal(source.split('\n')[1], 'name: ' + name)
    for (const root of ['.', example]) {
      assert.ok(JSON.parse(read(root + '/package.json')).files.includes(file))
      const path = resolve(root, file)
      assert.equal(read(path), source)
      for (const [, link] of source.matchAll(/\]\((\.\.?\/[^)#]+)/g)) read(resolve(dirname(path), link))
    }
  })
}
