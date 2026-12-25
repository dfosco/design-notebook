import { readFile, readdir } from 'node:fs/promises'
import { isDeepStrictEqual } from 'node:util'

const json = async file => JSON.parse(await readFile(file, 'utf8'))
export const kitVersion = (await json(new URL('./package.json', import.meta.url))).version

export async function loadFixtures(extra = []) {
  const dir = new URL('./fixtures/', import.meta.url)
  const files = (await readdir(dir)).filter(name => name.endsWith('.json')).sort()
  const groups = await Promise.all([...files.map(name => new URL(name, dir)), ...extra].map(json))
  if (!groups.length || groups.some(group => !Array.isArray(group) || !group.length)) {
    throw new Error('Each fixture file must contain a nonempty array')
  }
  return groups.flat()
}

export async function run(adapter, fixtures, { contracts, host = 'custom' } = {}) {
  const ids = new Set()
  const available = new Set()
  for (const item of fixtures) {
    if (!item || typeof item.id !== 'string' || !item.id || ids.has(item.id)
      || typeof item.contract !== 'string' || !item.contract
      || !Object.hasOwn(item, 'input') || !Object.hasOwn(item, 'expected')) {
      throw new Error('Invalid or duplicate fixture ' + item?.id)
    }
    ids.add(item.id)
    available.add(item.contract)
  }
  if (!fixtures.length || (contracts && !contracts.length)) throw new Error('Empty suite')
  for (const name of contracts ?? []) {
    if (!available.has(name)) throw new Error('Unknown contract ' + name)
  }
  const results = []
  for (const { id, contract, input, expected, version = 1 } of fixtures) {
    if (contracts && !contracts.includes(contract)) continue
    const row = { id, contract, version }
    if (!Object.hasOwn(adapter, contract) || typeof adapter[contract] !== 'function') {
      results.push({ ...row, ok: false, error: 'Missing adapter method' })
      continue
    }
    try {
      const observed = await adapter[contract](structuredClone(input))
      if (isDeepStrictEqual(observed, expected)) results.push({ ...row, ok: true })
      else {
        const value = JSON.parse(JSON.stringify(observed))
        if (!isDeepStrictEqual(value, observed)) throw new TypeError('Expected JSON observation')
        results.push({ ...row, ok: false, expected, observed: value })
      }
    } catch (error) {
      results.push({ ...row, ok: false, error: String(error) })
    }
  }
  return { kitVersion, host, total: fixtures.length, selected: results.length,
    ok: results.every(row => row.ok), results }
}
