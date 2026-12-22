import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
mkdirSync('data/build', { recursive: true })
const licenses = { Anton: readFileSync('dist/anton-license.txt', 'utf8') }
for (const family of ['inter', 'playfair-display', 'space-grotesk', 'oswald']) {
  const path = 'node_modules/@fontsource-variable/' + family + '/'
  copyFileSync(path + 'files/' + family + '-latin-wght-normal.woff2', 'dist/' + family + '.woff2')
  licenses[family] = readFileSync(path + 'LICENSE', 'utf8')
}
const lottie = 'node_modules/lottie-web/'
writeFileSync(
  'data/build/player.txt',
  '/*! ' +
    readFileSync(lottie + 'LICENSE.md', 'utf8') +
    ' */\n' +
    readFileSync(lottie + 'build/player/lottie_light_canvas.min.js', 'utf8'),
)
writeFileSync('data/build/licenses.txt', JSON.stringify(licenses))
