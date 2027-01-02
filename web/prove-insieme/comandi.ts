import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseEnv } from 'node:util'
import type { APIRequestContext } from '@playwright/test'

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
function esegui(comando: string, argomenti: string[], env = ambiente) {
  const { riuscito, testo } = lancia(comando, argomenti, env)
  if (!riuscito) throw new Error(`"${comando} ${argomenti.join(' ')}" non è riuscito:\n${testo}`)
  return testo
}

export const provaAdAvviare = () => lancia('pnpm', ['avvia'])
// Come su un computer senza il file ".env", anche se chi lancia le prove ce l'ha.
export const provaAdAvviareSenzaEnv = () => lancia('pnpm', ['avvia'], { ...progetto, COMPOSE_DISABLE_ENV_FILE: '1' })
// Come con un file ".env" a cui manca una riga.
export const provaAdAvviareSenza = (riga: string) =>
  lancia('pnpm', ['avvia'], { ...ambiente, [riga]: undefined, COMPOSE_DISABLE_ENV_FILE: '1' })
// "modifiche" sono righe di ".env" da cambiare, per esempio { PORTA: '8082' }.
export const avvia = (modifiche = {}) => esegui('pnpm', ['avvia'], { ...ambiente, ...modifiche })
export const ferma = () => esegui('pnpm', ['ferma'])
export const compose = (...argomenti: string[]) => esegui('docker', ['compose', ...argomenti])
export const cancellaTutto = () => void compose('down', '--volumes')

// Esegue un comando SQL come un certo utente, che entra nel database con la propria password.
type Utente = 'keycloak' | 'accessi'
export function provaSql(utente: Utente, sql: string) {
  const password = esempio[`PASSWORD_${utente.toUpperCase()}`]
  const collegamento = `postgresql://${utente}:${password}@database/piattaforma`
  return lancia('docker', ['compose', 'exec', '-T', 'database', 'psql', collegamento, '--tuples-only', '-c', sql])
}
export function sql(utente: Utente, comando: string) {
  const { riuscito, testo } = provaSql(utente, comando)
  if (!riuscito) throw new Error(testo)
  return testo.trim()
}

// Le due persone di prova di Keycloak.
type Persona = 'superadmin' | 'persona'
export const passwordDi = (persona: Persona) => esempio[`PASSWORD_${persona.toUpperCase()}`]!

// Entra senza aprire il browser: chiede la pagina di Keycloak e manda il suo modulo.
// Restituisce la pagina a cui si arriva. Con page.request è entrato anche il browser, perché i cookie sono gli stessi.
export async function entraCome(request: APIRequestContext, persona: Persona, ritorno = '/') {
  const pagina = await request.get(`/api/accessi/entra?ritorno=${encodeURIComponent(ritorno)}`)
  // Se Keycloak si ricorda della persona non chiede niente: siamo già tornati.
  if (!pagina.url().includes('/keycloak/')) return pagina

  const modulo = /<form[^>]* action="([^"]+)"/.exec(await pagina.text())?.[1]
  if (!modulo) throw new Error(`Keycloak non mostra il modulo per entrare: ${await pagina.text()}`)
  const form = { username: persona, password: passwordDi(persona) }
  // Nell'HTML la "&" dell'indirizzo è scritta "&amp;".
  const arrivo = await request.post(modulo.replaceAll('&amp;', '&'), { form })
  if (arrivo.url().includes('/keycloak/')) throw new Error(`"${persona}" non è entrato: ${await arrivo.text()}`)
  return arrivo
}

// Usa lo strumento di amministrazione di Keycloak, che sta nel suo container.
export function kcadm(comando: string) {
  const entra =
    './kcadm.sh config credentials --server http://localhost:8080/keycloak --realm master --user admin --password "$KC_BOOTSTRAP_ADMIN_PASSWORD"'
  const bash = `cd /opt/keycloak/bin && export HOME=/tmp && ${entra} && ./kcadm.sh ${comando}`
  return compose('exec', '-T', 'keycloak', 'bash', '-c', bash)
}
