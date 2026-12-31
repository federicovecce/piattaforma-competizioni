import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseEnv } from 'node:util'

const radice = join(import.meta.dirname, '../..')

// Un nome e una porta diversi da quelli di "pnpm avvia": le prove non toccano i dati di chi lavora.
const PORTA = '8081'
export const indirizzo = `http://localhost:${PORTA}`
const progetto = { ...process.env, COMPOSE_PROJECT_NAME: 'piattaforma-prove' }

const esempio = parseEnv(readFileSync(join(radice, '.env.example'), 'utf8'))
const ambiente = { ...progetto, ...esempio, PORTA }

// Lancia un comando nella radice del repository e restituisce com'è finito e che cosa ha scritto.
function lancia(comando: string, argomenti: string[], env: NodeJS.ProcessEnv = ambiente) {
  const { status, stdout, stderr, error } = spawnSync(comando, argomenti, { cwd: radice, env, encoding: 'utf8' })
  if (error) throw error
  return { riuscito: status === 0, testo: stdout + stderr }
}

// Come sopra, ma se il comando fallisce si ferma anche la prova.
function esegui(comando: string, argomenti: string[]) {
  const { riuscito, testo } = lancia(comando, argomenti)
  if (!riuscito) throw new Error(`"${comando} ${argomenti.join(' ')}" non è riuscito:\n${testo}`)
  return testo
}

export const provaAdAvviare = () => lancia('pnpm', ['avvia'])
export const avvia = () => esegui('pnpm', ['avvia'])
export const ferma = () => esegui('pnpm', ['ferma'])
export const compose = (...argomenti: string[]) => esegui('docker', ['compose', ...argomenti])
export const cancellaTutto = () => void compose('down', '--volumes')
