// Starts a film folder from the template.
//   node <skill>/scripts/new-film.mjs <folder> [slug]
// <folder> is where the film will live (usually "video" at the top of the product's repository).
// [slug] names the output files, for example "acme-intro". Nothing is overwritten.
import { cpSync, existsSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const [target, slug = 'product-intro'] = process.argv.slice(2)
if (!target) throw new Error('Say where: node new-film.mjs <folder> [slug]')
const to = path.resolve(target)
if (existsSync(to) && readdirSync(to).length) throw new Error(`${to} already has files in it. Choose an empty folder, or work in the film that is there.`)
cpSync(path.resolve(import.meta.dirname, '..', 'assets', 'template'), to, { recursive: true })
renameSync(path.join(to, 'gitignore'), path.join(to, '.gitignore'))
const edit = (file, change) => writeFileSync(path.join(to, file), change(readFileSync(path.join(to, file), 'utf8')))
edit('package.json', (s) => s.replace('"name": "product-intro-film"', `"name": "${slug}-film"`))
edit('src/script.ts', (s) => s.replace("slug: 'product-intro'", `slug: '${slug}'`))
console.log(`Film folder ready: ${to}
Next, in that folder:
  npm install
  node scripts/voice.mjs --estimate
  node scripts/stills.mjs Wide --cues`)
