#!/usr/bin/env node
// Blocca una pull request che non rispetta il ciclo di OpenSpec.
// Uso, dentro un clone con tutta la storia:
//   node controlla-change.mjs <base> <head> <ramo di arrivo> <ramo della pull request>
//
// Un capitolo ha un piano (docs/piani/capitolo-2.N.md), più change e un ramo suo (capitolo/2.N).
// 1. Sola specifica, piano compreso, verso main: unirla è il primo sì dell'autore.
// 2. Una pull request per change, da change/<nome> verso capitolo/2.N: agenti diversi, anche insieme.
// 3. Il capitolo intero, da capitolo/2.N verso main: unirla è il secondo sì dell'autore.
// 4. Sola archiviazione, verso main.
import { execFileSync } from "node:child_process";

const [base, head, arrivo, ramo] = process.argv.slice(2);
if (!base || !head || !arrivo || !ramo) {
  console.error("Uso: controlla-change.mjs <base> <head> <ramo di arrivo> <ramo della pull request>");
  process.exit(2);
}

const git = (...a) => execFileSync("git", a, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 28 });
const righe = (t) => t.split("\0").filter(Boolean);
const leggi = (rif, file) => {
  try { return git("show", `${rif}:${file}`); } catch { return null; }
};
const elenco = (rif, cartella) => righe(git("ls-tree", "-r", "-z", "--name-only", rif, "--", cartella));

const problemi = [];
const errore = (testo) => problemi.push(testo);

// Tutto è codice, tranne le specifiche e i documenti. Anche regole, agenti e controlli sono codice.
const eSpecifica = (f) => f.startsWith("openspec/") && f !== "openspec/config.yaml";
const eDocumento = (f) => f.startsWith("docs/") || f === "README.md" || f === "LICENSE";
const eCodice = (f) => !eSpecifica(f) && !eDocumento(f);

const nomeChange = (f) => /^openspec\/changes\/(?!archive\/)([^/]+)\//.exec(f)?.[1];
const nomeArchiviata = (f) => /^openspec\/changes\/archive\/\d{4}-\d{2}-\d{2}-([^/]+)\//.exec(f)?.[1];
const task = (testo) =>
  [...(testo ?? "").matchAll(/^\s*[-*] \[([ xX])\] (.*)$/gm)].map((m) => ({ fatto: m[1] !== " ", testo: m[2].trim() }));
const fatti = (testo) => task(testo).filter((t) => t.fatto).length;
const completa = (testo) => task(testo).length > 0 && task(testo).every((t) => t.fatto);
const senzaSpunte = (testo) => (testo ?? "").replace(/^(\s*[-*] \[)[ xX](\])/gm, "$1 $2");

const partenza = git("merge-base", base, head).trim();
const toccati = righe(git("diff", "--name-only", "--no-renames", "-z", partenza, head));
const codice = toccati.filter(eCodice);
const cambiate = [...new Set(toccati.map(nomeChange).filter(Boolean))];


// Il piano: chi fa che cosa e in quale ordine. Una riga per change:
// | `nome` | dipende da (nomi o "nessuna") | implementatore | verificatore |
const filePiano = (n) => `docs/piani/capitolo-${n}.md`;
const capitoloDelPiano = (f) => /^docs\/piani\/capitolo-(\d+\.\d+)\.md$/.exec(f)?.[1];
function leggiPiano(rif, capitolo) {
  const testo = leggi(rif, filePiano(capitolo));
  if (testo === null) return null;
  const change = [...testo.matchAll(/^\| `([a-z0-9-]+)` \| ([^|]+) \| `([^`|]+)` \| `([^`|]+)` \|/gm)].map((m) => ({
    nome: m[1],
    dipende: [...m[2].matchAll(/`([a-z0-9-]+)`/g)].map((d) => d[1]),
    implementatore: m[3],
    verificatore: m[4],
  }));
  return { capitolo, change, motivo: /^Perché in sequenza: \S.{20,}$/m.test(testo) };
}
const piani = (rif) => elenco(rif, "docs/piani").map(capitoloDelPiano).filter(Boolean).map((c) => leggiPiano(rif, c));
const taskDi = (rif, nome) => leggi(rif, `openspec/changes/${nome}/tasks.md`);
const agente = (c) => git("log", "-1", "--format=%(trailers:key=Agente,valueonly)", c).trim();

if (codice.length > 0) controllaCodice();
else controllaSpecifiche();

function controllaCodice() {
  const capitolo = /^capitolo\/(\d+\.\d+)$/.exec(arrivo === "main" ? ramo : arrivo)?.[1];
  if (!capitolo) {
    errore(`Il codice arriva su main solo dal ramo capitolo/2.N, e lì solo da change/<nome>. Qui: ${ramo} verso ${arrivo}.`);
    return;
  }
  const piano = leggiPiano(base, capitolo);
  if (!piano) {
    errore(`Il piano ${filePiano(capitolo)} non è ancora approvato: prima va unita la sua specifica, da sola.`);
    return;
  }
  const capitoloIntero = arrivo === "main";
  const attese = capitoloIntero ? piano.change : piano.change.filter((c) => ramo === `change/${c.nome}`);
  if (attese.length === 0) {
    errore(`Il ramo ${ramo} non corrisponde a nessuna change del piano.`);
    return;
  }

  // Le specifiche approvate non si toccano: del ciclo cambiano solo le spunte e i rapporti.
  const nomi = new Set(attese.map((c) => c.nome));
  const rapporto = `docs/piani/capitolo-${capitolo}-verifica.md`;
  for (const f of toccati) {
    if (f.startsWith("docs/piani/") && !(capitoloIntero && f === rapporto)) errore(`Il piano approvato non si cambia insieme al codice: ${f}`);
    if (!eSpecifica(f)) continue;
    const nome = nomeChange(f);
    const ammesso = nomi.has(nome) && (f.endsWith(`/${nome}/tasks.md`) || f.endsWith(`/${nome}/verifica.md`));
    if (!ammesso) errore(`La specifica approvata non si cambia insieme al codice: ${f}`);
  }

  // Ogni commit con codice chiude un task di una sola change, ed è firmato da chi la implementa.
  const ultimo = new Map();
  let ultimoConCodice = null;
  for (const c of git("rev-list", "--reverse", "--topo-order", `${base}..${head}`).trim().split("\n").filter(Boolean)) {
    const genitori = git("rev-list", "--parents", "-n", "1", c).trim().split(" ").slice(1);
    const corto = c.slice(0, 8);
    if (genitori.length > 1) {
      // In un merge pulito nessun file è diverso da entrambi i genitori.
      if (righe(git("diff-tree", "--cc", "--no-commit-id", "--name-only", "-r", "-z", c)).some(eCodice)) {
        errore(`Il commit di unione ${corto} contiene codice scritto a mano.`);
      }
      continue;
    }
    const file = righe(git("diff-tree", "--no-commit-id", "--name-only", "--no-renames", "-r", "-z", c));
    for (const f of file.filter((f) => f.endsWith("/verifica.md") && nomeChange(f))) {
      const chi = attese.find((a) => a.nome === nomeChange(f));
      if (chi && agente(c) !== chi.verificatore) errore(`Il rapporto ${corto} deve venire da ${chi.verificatore}, non da "${agente(c)}".`);
    }
    if (!file.some(eCodice)) continue;
    ultimoConCodice = c;
    const chiusi = attese.flatMap((a) => Array(Math.max(0, fatti(taskDi(c, a.nome)) - fatti(taskDi(`${c}^`, a.nome)))).fill(a));
    if (chiusi.length !== 1) {
      errore(`Il commit ${corto} cambia il codice e chiude ${chiusi.length} task: deve chiuderne uno.`);
      continue;
    }
    ultimo.set(chiusi[0].nome, c);
    if (agente(c) !== chiusi[0].implementatore) errore(`Il commit ${corto} deve venire da ${chiusi[0].implementatore}, non da "${agente(c)}".`);
  }

  for (const { nome, dipende } of attese) {
    if (leggi(base, `openspec/changes/${nome}/.openspec.yaml`) === null) {
      errore(`La change "${nome}" non è ancora approvata: prima va unita la sua specifica, da sola.`);
      continue;
    }
    if (senzaSpunte(taskDi(base, nome)) !== senzaSpunte(taskDi(head, nome))) errore(`"${nome}": il testo dei task è diverso da quello approvato.`);
    if (!completa(taskDi(head, nome))) errore(`"${nome}": task aperti ${task(taskDi(head, nome)).filter((t) => !t.fatto).length}.`);
    if (!capitoloIntero) {
      for (const d of dipende) if (!completa(taskDi(base, d))) errore(`"${nome}" dipende da "${d}", che non è ancora finita.`);
    }
    controllaRapporto(`openspec/changes/${nome}/verifica.md`, ultimo.get(nome));
  }
  if (capitoloIntero) controllaRapporto(rapporto, ultimoConCodice);
}

function controllaRapporto(file, atteso) {
  const verifica = leggi(head, file);
  if (verifica === null) {
    errore(`Manca la verifica: ${file}`);
    return;
  }
  const commit = /^Commit verificato: ([0-9a-f]{40})\s*$/m.exec(verifica)?.[1];
  if (file.startsWith("docs/piani/")) {
    // Il capitolo si verifica tutto insieme: dopo il commit verificato non può cambiare altro codice.
    let dopo = null;
    try { dopo = righe(git("diff", "--name-only", "--no-renames", "-z", commit ?? "", head)).filter(eCodice); } catch { /* commit sconosciuto */ }
    if (!commit || dopo === null || dopo.length > 0) errore(`${file}: la verifica non riguarda il codice finale del capitolo.`);
  } else if (!commit || commit !== atteso) {
    errore(`${file}: la verifica non riguarda l'ultimo commit con codice (${atteso}).`);
  }
  if (!/^Problemi critici: 0\s*$/m.test(verifica)) errore(`${file}: non dichiara zero problemi critici.`);
  if (!/^Controlli non eseguiti: 0\s*$/m.test(verifica)) errore(`${file}: dichiara controlli non eseguiti, o non lo dice.`);
}

function controllaPiano(piano) {
  const { capitolo, change } = piano;
  const visti = new Map();
  if (change.length === 0) errore(`Il piano ${capitolo} non assegna nessuna change.`);
  for (const c of change) {
    for (const d of c.dipende) if (!visti.has(d)) errore(`Piano ${capitolo}: "${c.nome}" dipende da "${d}", che deve venire prima nella tabella.`);
    if (c.implementatore === c.verificatore) errore(`Piano ${capitolo}: "${c.nome}" è verificata da chi la scrive.`);
    if (change.some((a) => a !== c && a.implementatore === c.implementatore)) errore(`Piano ${capitolo}: ${c.implementatore} ha più di una change.`);
    visti.set(c.nome, new Set(c.dipende.flatMap((d) => [d, ...(visti.get(d) ?? [])])));
  }
  const inParallelo = change.some((a, i) => change.slice(i + 1).some((b) => !visti.get(b.nome).has(a.nome)));
  if (!inParallelo && !piano.motivo) errore(`Piano ${capitolo}: niente procede in parallelo e manca la riga "Perché in sequenza: ...".`);
}

function controllaSpecifiche() {
  if (arrivo !== "main") errore("Specifiche, piani e archiviazioni si uniscono a main, non al ramo del capitolo.");
  const pianiInHead = piani(head);
  const attive = [...new Set(elenco(head, "openspec/changes").map(nomeChange).filter(Boolean))];
  const conChangeAttive = pianiInHead.filter((p) => p.change.some((c) => attive.includes(c.nome)));
  if (conChangeAttive.length > 1) errore(`Un solo capitolo alla volta. Aperti: ${conChangeAttive.map((p) => p.capitolo).join(", ")}.`);
  for (const p of pianiInHead) if (toccati.includes(filePiano(p.capitolo))) controllaPiano(p);
  for (const nome of attive) {
    if (!pianiInHead.some((p) => p.change.some((c) => c.nome === nome))) errore(`"${nome}" non è assegnata in nessun piano.`);
  }
  const archiviate = [...new Set(toccati.map(nomeArchiviata).filter(Boolean))];
  const inHead = new Set(elenco(head, "openspec/changes").map(nomeChange).filter(Boolean));

  for (const nome of cambiate) {
    const cartella = `openspec/changes/${nome}`;
    if (!inHead.has(nome)) {
      if (!archiviate.includes(nome)) errore(`La change "${nome}" è sparita senza essere archiviata.`);
      continue;
    }
    if (leggi(head, `${cartella}/.openspec.yaml`) === null) errore(`"${nome}" non è nata con "openspec new change".`);
    if (task(leggi(head, `${cartella}/tasks.md`)).length === 0) errore(`"${nome}" non ha un elenco di task.`);
    if (fatti(leggi(head, `${cartella}/tasks.md`)) > 0) errore(`"${nome}" ha task già chiusi, ma qui non c'è codice.`);
  }
  for (const nome of archiviate) {
    if (!completa(leggi(base, `openspec/changes/${nome}/tasks.md`))) {
      errore(`"${nome}" non si può archiviare: su main non esiste o ha task aperti.`);
    }
    if (inHead.has(nome)) errore(`"${nome}" è archiviata ma è rimasta anche fra le change attive.`);
  }
  if (toccati.some((f) => f.startsWith("openspec/specs/")) && archiviate.length === 0) {
    errore("openspec/specs/ cambia solo quando si archivia una change.");
  }
}

if (problemi.length > 0) {
  console.error(`Pull request bloccata:\n${problemi.map((p) => `- ${p}`).join("\n")}`);
  process.exit(1);
}
console.log(codice.length > 0 ? `Codice collegato alle change: ${cambiate.join(", ")}.` : "Solo specifiche o documenti: regole rispettate.");
