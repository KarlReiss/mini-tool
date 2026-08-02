import fs from 'fs-extra'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const wotUiPath = path.resolve(__dirname, 'node_modules/@wot-ui/ui')

function fixVueStyleTag(dir) {
  const files = fs.readdirSync(dir)
  files.forEach((file) => {
    const filePath = path.join(dir, file)
    const stat = fs.statSync(filePath)
    if (stat.isDirectory()) {
      fixVueStyleTag(filePath)
    }
    else if (file.endsWith('.vue')) {
      let content = fs.readFileSync(filePath, 'utf-8')
      const original = content
      content = content.replace(
        /<style lang="scss">\s*@use '\.\/index\.scss';\s*<\/style>/g,
        `<style lang="scss">
@import './index.scss';
</style>`,
      )
      if (content !== original) {
        fs.writeFileSync(filePath, content, 'utf-8')
        console.log(`Fixed: ${filePath}`)
      }
    }
  })
}

if (!fs.existsSync(wotUiPath)) {
  console.error('Cannot find @wot-ui/ui')
  process.exit(1)
}

console.log('Found @wot-ui/ui at:', wotUiPath)
fixVueStyleTag(wotUiPath)
console.log('Done fixing wot-ui vue style tags')
