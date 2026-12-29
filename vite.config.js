import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Resuelve el `base` de Vite de forma robusta.
//   base '/' en dev y para subdominio; '/corpus/' al desplegar como subcarpeta.
// ⚠️ Git-Bash (MSYS) CONVIERTE el valor "/corpus/" de una env var en la ruta del
// install de Git, p. ej. "/Program Files/Git/corpus/" → el index.html apuntaba a
// "/Program Files/Git/corpus/assets/..." → 503 → PANTALLA EN BLANCO. Aquí lo
// reparamos: recortamos cualquier prefijo "…/Git/" y normalizamos slashes. Así el
// build sale correcto sin importar la shell (Bash/PowerShell) o MSYS_NO_PATHCONV.
function resolveBase() {
  let b = process.env.CORPUS_BASE || ''
  b = b.replace(/^.*[/\\]Git[/\\]/i, '/') // deshace el mangle de MSYS
  if (!b) return '/'
  if (!b.startsWith('/')) b = '/' + b
  if (!b.endsWith('/')) b = b + '/'
  return b
}

export default defineConfig({
  base: resolveBase(),
  plugins: [react(), tailwindcss()],
  server: { host: true },
})
