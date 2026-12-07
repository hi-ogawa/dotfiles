// Renders captured ANSI terminal output as a PNG in a terminal window frame.
// Usage: npx -y -p playwright node render-terminal.mjs <input.ansi> <output.png> [scale]
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

async function main() {
  const [input, output, scale = '1'] = process.argv.slice(2)

  // `npx -p playwright` puts the package's `.bin` on PATH but not on the module path
  const binDirectory = process.env.PATH.split(':').find((directory) => directory.endsWith('node_modules/.bin'))
  const { chromium } = createRequire(join(binDirectory, '..', 'x.js'))('playwright')

  const html = renderPage(convertAnsiToHtml(readFileSync(input, 'utf8').trimEnd()))
  const browser = await chromium.launch()
  const page = await browser.newPage({ deviceScaleFactor: Number(scale) })
  await page.setContent(html)
  await page.locator('.window').screenshot({ path: output, omitBackground: true })
  await browser.close()
}

function renderPage(body) {
  return `<!doctype html>
<meta charset="utf-8">
<style>
  body { margin: 0; background: transparent; }
  .window { display: inline-block; background: #1e1e1e; border-radius: 8px; padding: 12px 16px 16px; }
  .dots { display: flex; gap: 8px; margin-bottom: 12px; }
  .dots span { width: 12px; height: 12px; border-radius: 50%; }
  pre { margin: 0; color: #cccccc; font: 13px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-ligatures: none; }
</style>
<div class="window">
  <div class="dots"><span style="background:#ff5f57"></span><span style="background:#febc2e"></span><span style="background:#28c840"></span></div>
  <pre>${body}</pre>
</div>`
}

function convertAnsiToHtml(text) {
  let style = {}
  let html = ''
  // keep SGR sequences and drop every other escape sequence
  for (const part of text.split(/(\x1b\[[\d;]*m)|\x1b\[[\d;?]*[A-Za-z]/)) {
    if (!part) continue
    const sgrMatch = part.match(/^\x1b\[([\d;]*)m$/)
    if (sgrMatch) {
      style = applySgrCodes(style, (sgrMatch[1] || '0').split(';').map(Number))
      continue
    }
    const css = formatCss(style)
    html += css ? `<span style="${css}">${escapeHtml(part)}</span>` : escapeHtml(part)
  }
  return html
}

function applySgrCodes(previous, codes) {
  let style = { ...previous }
  for (let index = 0; index < codes.length; index++) {
    const code = codes[index]
    if (code === 0) style = {}
    else if (code === 1) style.bold = true
    else if (code === 2) style.dim = true
    else if (code === 22) style.bold = style.dim = false
    else if (code === 3) style.italic = true
    else if (code === 23) style.italic = false
    else if (code === 4) style.underline = true
    else if (code === 24) style.underline = false
    else if (code >= 30 && code <= 37) style.foreground = PALETTE[code - 30]
    else if (code >= 90 && code <= 97) style.foreground = PALETTE[code - 90 + 8]
    else if (code === 39) style.foreground = undefined
    else if (code >= 40 && code <= 47) style.background = PALETTE[code - 40]
    else if (code >= 100 && code <= 107) style.background = PALETTE[code - 100 + 8]
    else if (code === 49) style.background = undefined
    else if (code === 38 || code === 48) {
      const key = code === 38 ? 'foreground' : 'background'
      if (codes[index + 1] === 5) {
        style[key] = getColor256(codes[index + 2])
        index += 2
      } else if (codes[index + 1] === 2) {
        style[key] = `rgb(${codes[index + 2]},${codes[index + 3]},${codes[index + 4]})`
        index += 4
      }
    }
  }
  return style
}

function formatCss(style) {
  return [
    style.foreground && `color:${style.foreground}`,
    style.background && `background:${style.background}`,
    style.bold && 'font-weight:bold',
    style.dim && 'opacity:0.6',
    style.italic && 'font-style:italic',
    style.underline && 'text-decoration:underline',
  ]
    .filter(Boolean)
    .join(';')
}

function getColor256(code) {
  if (code < 16) return PALETTE[code]
  if (code >= 232) {
    const gray = 8 + (code - 232) * 10
    return `rgb(${gray},${gray},${gray})`
  }
  const cubeIndex = code - 16
  const toChannel = (level) => (level ? 55 + level * 40 : 0)
  const red = toChannel(Math.floor(cubeIndex / 36))
  const green = toChannel(Math.floor(cubeIndex / 6) % 6)
  const blue = toChannel(cubeIndex % 6)
  return `rgb(${red},${green},${blue})`
}

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

const PALETTE = [
  '#1e1e1e', '#f14c4c', '#23d18b', '#f5f543', '#3b8eea', '#d670d6', '#29b8db', '#cccccc',
  '#666666', '#f14c4c', '#23d18b', '#f5f543', '#3b8eea', '#d670d6', '#29b8db', '#e5e5e5',
]

main()
