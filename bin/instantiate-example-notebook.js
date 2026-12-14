#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const source = path.join(repositoryRoot, 'examples/hyperbase/notebook')
const destination = path.join(repositoryRoot, 'example-notebook')

if (fs.existsSync(destination)) {
  throw new Error(`Refusing to replace existing ${destination}. Remove it first if you want a fresh example copy.`)
}
if (!fs.existsSync(path.join(source, 'backstage/runtime/bin/notebook.js'))) {
  throw new Error('Bundled portable runtime is missing from the Hyperbase example.')
}
fs.cpSync(source, destination, { recursive: true, errorOnExist: true })
console.log(`Created ${destination} from examples/hyperbase/notebook`)
