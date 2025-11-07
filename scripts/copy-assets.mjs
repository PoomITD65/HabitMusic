import fs from 'fs'
import path from 'path'

const root = process.cwd()
const srcDir = path.join(root, 'assets')
const outDir = path.join(root, 'out', 'assets')

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true })
  for (const entry of fs.readdirSync(src)) {
    const s = path.join(src, entry)
    const d = path.join(dest, entry)
    const stat = fs.statSync(s)
    if (stat.isDirectory()) copyDir(s, d)
    else fs.copyFileSync(s, d)
  }
}

copyDir(srcDir, outDir)
console.log(`[copy-assets] Copied assets -> ${path.relative(root, outDir)}`)

