const fs = require('fs')
const path = require('path')

const outDir = path.join(__dirname, 'out')

// Step 1: Rename _next → next
const oldPath = path.join(outDir, '_next')
const newPath = path.join(outDir, 'next')
if (fs.existsSync(oldPath)) {
  fs.renameSync(oldPath, newPath)
  console.log('✅ Renamed _next → next')
}

// Step 2: Process all HTML files
function processDir(dir) {
  fs.readdirSync(dir).forEach((file) => {
    const fullPath = path.join(dir, file)
    if (fs.statSync(fullPath).isDirectory()) {
      processDir(fullPath)
    } else if (file.endsWith('.html')) {
      let content = fs.readFileSync(fullPath, 'utf8')

      // Fix asset paths
      content = content.split('/_next/').join('/next/')
      content = content.split('./_next/').join('./next/')

      // Extract inline scripts to external files (required by Chrome MV3 CSP)
      let scriptIndex = 0
      content = content.replace(
        /<script>([\s\S]*?)<\/script>/g,
        (match, scriptContent) => {
          if (!scriptContent.trim()) return match
          const scriptFile = `inline-${scriptIndex++}.js`
          const scriptPath = path.join(outDir, scriptFile)
          fs.writeFileSync(scriptPath, scriptContent)
          console.log(`✅ Extracted inline script → ${scriptFile}`)
          return `<script src="./${scriptFile}"></script>`
        }
      )

      fs.writeFileSync(fullPath, content)
      console.log(`✅ Patched ${file}`)
    }
  })
}

processDir(outDir)
console.log('\n✅ Extension ready to load in Chrome!')