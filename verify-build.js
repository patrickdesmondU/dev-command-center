#!/usr/bin/env node
/**
 * Post-build verification script
 * Run after `next build` to confirm the /out folder is
 * correctly structured for Chrome extension loading.
 */

const fs = require('fs')
const path = require('path')

const OUT = path.join(__dirname, 'out')
const REQUIRED = [
  'index.html',
  'manifest.json',
  'icons/icon16.png',
  'icons/icon32.png',
  'icons/icon48.png',
  'icons/icon128.png',
]

console.log('\n🔍 Verifying extension build output...\n')

let allGood = true

REQUIRED.forEach((file) => {
  const fullPath = path.join(OUT, file)
  const exists = fs.existsSync(fullPath)
  console.log(`  ${exists ? '✅' : '❌'} ${file}`)
  if (!exists) allGood = false
})

const indexPath = path.join(OUT, 'index.html')
if (fs.existsSync(indexPath)) {
  const size = fs.statSync(indexPath).size
  console.log(`\n  📄 index.html size: ${(size / 1024).toFixed(1)}KB`)
  if (size < 500) {
    console.log('  ⚠️  index.html looks too small — possible empty build')
    allGood = false
  }
}

console.log(allGood
  ? '\n✅ Build verified — ready to load in Chrome!\n'
  : '\n❌ Build issues found — check the errors above.\n'
)

process.exit(allGood ? 0 : 1)