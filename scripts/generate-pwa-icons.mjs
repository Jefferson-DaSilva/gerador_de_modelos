import sharp from 'sharp'
import { join } from 'path'
import { fileURLToPath } from 'url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const publicDir = join(__dirname, '..', 'public')
const sourceSvg = join(publicDir, 'favicon.svg')

const sizes = [192, 512]

for (const size of sizes) {
  await sharp(sourceSvg)
    .resize(size, size)
    .png()
    .toFile(join(publicDir, `pwa-${size}x${size}.png`))
  console.log(`Generated pwa-${size}x${size}.png`)
}
