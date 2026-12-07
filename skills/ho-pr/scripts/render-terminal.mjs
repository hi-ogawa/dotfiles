// Renders captured ANSI terminal output as a PNG in a terminal window frame.
// Usage: npx -y -p playwright node render-terminal.mjs <input.ansi> <output.png> [scale]
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

const palette = [
  '#1e1e1e', '#f14c4c', '#23d18b', '#f5f543', '#3b8eea', '#d670d6', '#29b8db', '#cccccc',
  '#666666', '#f14c4c', '#23d18b', '#f5f543', '#3b8eea', '#d670d6', '#29b8db', '#e5e5e5',
]

function color256(n) {
  if (n < 16) return palette[n]
  if (n >= 232) {
    const v = 8 + (n - 232) * 10
    return `rgb(${v},${v},${v})`
  }
  const i = n - 16
  const c = (v) => (v ? 55 + v * 40 : 0)
  return `rgb(${c(Math.floor(i / 36))},${c(Math.floor(i / 6) % 6)},${c(i % 6)})`
}

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function ansiToHtml(text) {
  let state = {}
  let html = ''
  // keep SGR sequences and drop every other escape sequence
  for (const part of text.split(/(\x1b\[[\d;]*m)|\x1b\[[\d;?]*[A-Za-z]/)) {
    if (!part) continue
    const sgr = part.match(/^\x1b\[([\d;]*)m$/)
    if (!sgr) {
      const style = [
        state.fg && `color:${state.fg}`,
        state.bg && `background:${state.bg}`,
        state.bold && 'font-weight:bold',
        state.dim && 'opacity:0.6',
        state.italic && 'font-style:italic',
        state.underline && 'text-decoration:underline',
      ].filter(Boolean)
      html += style.length ? `<span style="${style.join(';')}">${escapeHtml(part)}</span>` : escapeHtml(part)
      continue
    }
    const codes = (sgr[1] || '0').split(';').map(Number)
    for (let i = 0; i < codes.length; i++) {
      const code = codes[i]
      if (code === 0) state = {}
      else if (code === 1) state.bold = true
      else if (code === 2) state.dim = true
      else if (code === 22) state.bold = state.dim = false
      else if (code === 3) state.italic = true
      else if (code === 23) state.italic = false
      else if (code === 4) state.underline = true
      else if (code === 24) state.underline = false
      else if (code >= 30 && code <= 37) state.fg = palette[code - 30]
      else if (code >= 90 && code <= 97) state.fg = palette[code - 90 + 8]
      else if (code === 39) state.fg = undefined
      else if (code >= 40 && code <= 47) state.bg = palette[code - 40]
      else if (code >= 100 && code <= 107) state.bg = palette[code - 100 + 8]
      else if (code === 49) state.bg = undefined
      else if (code === 38 || code === 48) {
        const key = code === 38 ? 'fg' : 'bg'
        if (codes[i + 1] === 5) {
          state[key] = color256(codes[i + 2])
          i += 2
        } else if (codes[i + 1] === 2) {
          state[key] = `rgb(${codes[i + 2]},${codes[i + 3]},${codes[i + 4]})`
          i += 4
        }
      }
    }
  }
  return html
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

async function main() {
  const [input, output, scale = '1'] = process.argv.slice(2)

  // `npx -p playwright` puts the package's `.bin` on PATH but not on the module path
  const bin = process.env.PATH.split(':').find((dir) => dir.endsWith('node_modules/.bin'))
  const { chromium } = createRequire(join(bin, '..', 'x.js'))('playwright')

  const html = renderPage(ansiToHtml(readFileSync(input, 'utf8').trimEnd()))
  const browser = await chromium.launch()
  const page = await browser.newPage({ deviceScaleFactor: Number(scale) })
  await page.setContent(html)
  await page.locator('.window').screenshot({ path: output, omitBackground: true })
  await browser.close()
}

main()
