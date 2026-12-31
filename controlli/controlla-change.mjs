#!/usr/bin/env node
// Blocca una pull request che non rispetta il ciclo di lavoro.
// Uso, dentro un clone con tutta la storia:
//   node controlla-change.mjs <base> <head> <ramo di arrivo> <ramo della pull request>
//
// Le pull request ammesse sono tre:
// - change/<nome> verso capitolo/2.N: il lavoro di un solo agente;
// - capitolo/2.N verso main: il capitolo intero, che diventa un solo commit;
// - regole/<tema> verso main: solo le regole di lavoro, mai l'applicazione.
import { execFileSync } from "node:child_process";

const [base, head, arrivo, ramo] = process.argv.slice(2);
if (!base || !head || !arrivo || !ramo) {
  console.error("Uso: controlla-change.mjs <base> <head> <ramo di arrivo> <ramo della pull request>");
  process.exit(2);
}

// --- Git ---
// Durante un controllo la storia non cambia: ogni comando si esegue una volta sola.
const memoria = new Map();
function git(...a) {
  const chiave = a.join("\0");
  if (!memoria.has(chiave)) {
    try { memoria.set(chiave, { testo: execFileSync("git", a, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 28 }) }); }
    catch (guasto) { memoria.set(chiave, { guasto }); }
  }
  const { testo, guasto } = memoria.get(chiave);
  if (guasto) throw guasto;
  return testo;
}
const riesce = (...a) => { try { git(...a); return true; } catch { return false; } };
const separa = (testo, segno) => testo.split(segno).filter(Boolean);
const leggi = (rif, file) => { try { return git("show", `${rif}:${file}`); } catch { return null; } };
const elenco = (rif, cartella) => separa(git("ls-tree", "-r", "-z", "--name-only", rif, "--", cartella), "\0");
const differenze = (a, b) => separa(git("diff", "--name-only", "--no-renames", "-z", a, b), "\0");
const commit = (...a) => separa(git("rev-list", "--reverse", "--topo-order", ...a), "\n");
const genitori = (c) => git("rev-list", "--parents", "-n", "1", c).trim().split(" ").slice(1);
const riga = (c, chiave) => git("log", "-1", `--format=%(trailers:key=${chiave},valueonly)`, c).trim();
const discende = (c, da) => riesce("merge-base", "--is-ancestor", da, c);

const problemi = [];
const errore = (testo) => problemi.push(testo);

// --- Che cosa è un file ---
// Tutto è lavoro da assegnare e verificare, documenti compresi, tranne specifiche, piani e rapporti.
const eSpecifica = (f) => /^openspec\/(changes|specs)\/.*(\.md|\/\.openspec\.yaml)$/.test(f);
const ePiano = (f) => /^docs\/piani\/[^/]+\.md$/.test(f);
const eCodice = (f) => !eSpecifica(f) && !ePiano(f);
// Il giudice non si cambia insieme al lavoro che deve giudicare.
const eGiudice = (f) => f.startsWith("controlli/") || f === ".github/workflows/procedura.yml";
const eRegola = (f) => /^(CLAUDE\.md$|\.claude\/|\.agents\/|\.github\/|controlli\/|openspec\/config\.yaml$|docs\/piani\/README\.md$)/.test(f);

// --- Le change ---
const nomeAttiva = (f) => /^openspec\/changes\/(?!archive\/)([^/]+)\//.exec(f)?.[1];
const attive = (rif) => [...new Set(elenco(rif, "openspec/changes").map(nomeAttiva).filter(Boolean))];
// La cartella di una change, prima o dopo l'archiviazione.
function cartella(rif, nome) {
  if (leggi(rif, `openspec/changes/${nome}/.openspec.yaml`) !== null) return `openspec/changes/${nome}`;
  const f = elenco(rif, "openspec/changes/archive").find((x) => new RegExp(`^openspec/changes/archive/\\d{4}-\\d{2}-\\d{2}-${nome}/\\.openspec\\.yaml$`).test(x));
  return f ? f.slice(0, -"/.openspec.yaml".length) : null;
}
const leggiDi = (rif, nome, file) => { const c = cartella(rif, nome); return c && leggi(rif, `${c}/${file}`); };
const task = (testo) => [...(testo ?? "").matchAll(/^\s*[-*] \[([ xX])\] /gm)].map((m) => m[1] !== " ");
const fatti = (rif, nome) => task(leggiDi(rif, nome, "tasks.md")).filter(Boolean).length;
const finita = (rif, nome) => { const t = task(leggiDi(rif, nome, "tasks.md")); return t.length > 0 && t.every(Boolean); };
// Il testo approvato di una change: tutto, tranne le spunte e il rapporto.
function approvato(rif, nome) {
  const c = cartella(rif, nome);
  if (!c) return null;
  return elenco(rif, c).filter((f) => f !== `${c}/verifica.md`).sort()
    .map((f) => `${f.slice(c.length)}\n${leggi(rif, f).replace(/^(\s*[-*] \[)[ xX](\])/gm, "$1 $2")}`).join("\n");
}

// --- Il piano del capitolo ---
const capitolo = /^capitolo\/(\d+\.\d+)$/.exec(arrivo === "main" ? ramo : arrivo)?.[1];
const intero = arrivo === "main";
const filePiano = `docs/piani/capitolo-${capitolo}.md`;
const fileRapporto = `docs/piani/capitolo-${capitolo}-verifica.md`;
const RIGA_APPROVAZIONE = /^Specifiche approvate: ([0-9a-f]{40})[ \t]*$/gm;

function leggiPiano(rif) {
  const testo = leggi(rif, filePiano);
  if (testo === null) return null;
  const righe = testo.split("\n").filter((r) => r.startsWith("|")).slice(2);
  const change = [];
  for (const r of righe) {
    const m = /^\| `([a-z0-9-]+)` \| (nessuna|`[a-z0-9-]+`(?:, `[a-z0-9-]+`)*) \| `([a-z0-9-]+)` \| `([a-z0-9-]+)` \|$/.exec(r.trimEnd());
    if (!m) { errore(`Piano: riga non riconosciuta: ${r}`); continue; }
    change.push({ nome: m[1], dipende: [...m[2].matchAll(/`([^`]+)`/g)].map((d) => d[1]), implementatore: m[3], verificatore: m[4] });
  }
  return {
    change,
    verificatore: /^Verificatore del capitolo: `([a-z0-9-]+)`\s*$/m.exec(testo)?.[1],
    motivo: /^Perché in sequenza: \S.{20,}$/m.test(testo),
    approvazioni: [...testo.matchAll(RIGA_APPROVAZIONE)].map((m) => m[1]),
    testo: testo.replace(RIGA_APPROVAZIONE, "").trim(),
  };
}

function controllaPiano({ change, verificatore, motivo }) {
  const prima = new Map();
  if (change.length === 0) errore("Piano: nessuna change assegnata.");
  for (const c of change) {
    for (const d of c.dipende) if (!prima.has(d)) errore(`Piano: "${c.nome}" dipende da "${d}", che deve venire prima nella tabella.`);
    if (change.some((a) => a !== c && a.implementatore === c.implementatore)) errore(`Piano: ${c.implementatore} ha più di una change.`);
    if (c.implementatore === c.verificatore) errore(`Piano: "${c.nome}" è verificata da chi la scrive.`);
    prima.set(c.nome, new Set(c.dipende.flatMap((d) => [d, ...(prima.get(d) ?? [])])));
  }
  if (!verificatore) errore('Piano: manca la riga "Verificatore del capitolo: `nome`".');
  if (change.some((c) => c.implementatore === verificatore)) errore("Piano: il verificatore del capitolo ha scritto codice.");
  const insieme = change.some((a, i) => change.slice(i + 1).some((b) => !prima.get(b.nome).has(a.nome)));
  if (!insieme && !motivo) errore('Piano: niente procede in parallelo e manca la riga "Perché in sequenza: ...".');
}

// Il primo sì: specifiche e piano fermi al commit approvato, e nessun codice prima.
function controllaApprovazione(rif, piano, inizio) {
  const [prima, ultima] = [piano.approvazioni[0], piano.approvazioni.at(-1)];
  if (!prima) { errore('Piano: manca la riga "Specifiche approvate: <commit>", il primo sì dell\'autore.'); return null; }
  for (const a of piano.approvazioni) if (!discende(rif, a) || discende(inizio, a)) { errore(`Piano: ${a.slice(0, 8)} non è un commit di questo capitolo.`); return null; }
  // Le regole di main possono cambiare a metà capitolo: si guarda solo ciò che ha aggiunto il capitolo.
  if (differenze(git("merge-base", inizio, prima).trim(), prima).some(eCodice)) errore("C'è codice prima dell'approvazione delle specifiche.");
  if (leggiPiano(ultima)?.testo !== piano.testo) errore("Il piano è diverso da quello approvato.");
  for (const { nome } of piano.change) {
    if (!cartella(ultima, nome)) errore(`"${nome}" non è fra le specifiche approvate, o non è nata con "openspec new change".`);
    else if (approvato(ultima, nome) !== approvato(rif, nome)) errore(`"${nome}": la specifica è diversa da quella approvata.`);
    if (fatti(prima, nome) > 0) errore(`"${nome}": task chiusi prima dell'approvazione.`);
  }
  // Il lavoro comincia dopo il commit che registra il sì, non dopo quello approvato.
  return commit(`${inizio}..${rif}`).find((c) => leggi(c, filePiano)?.includes(`Specifiche approvate: ${prima}`));
}

// Ogni commit di lavoro chiude un task di una sola change ed è firmato da chi la implementa.
function controllaCommit(piano, approvazione) {
  const ultimo = new Map();
  const avviata = new Set();
  for (const c of commit(`${base}..${head}`)) {
    const corto = c.slice(0, 8);
    const da = genitori(c);
    if (da.length > 1) {
      // Un'unione deve dare esattamente ciò che Git produce da solo.
      let atteso = null;
      try { atteso = git("merge-tree", "--write-tree", ...da).split("\n")[0]; } catch { /* conflitto */ }
      if (da.length > 2 || atteso !== git("rev-parse", `${c}^{tree}`).trim()) errore(`L'unione ${corto} contiene modifiche fatte a mano.`);
      continue;
    }
    const file = separa(git("diff-tree", "--no-commit-id", "--name-only", "--no-renames", "-r", "-z", c), "\0");
    const chi = riga(c, "Agente");
    const apply = riga(c, "Apply");
    for (const a of piano.change) {
      const stato = `ready ${fatti(c, a.nome)}/${task(leggiDi(c, a.nome, "tasks.md")).length}`;
      if (a.implementatore === chi && apply === stato) avviata.add(a.nome);
    }

    const rapporti = file.filter((f) => f.endsWith("/verifica.md") && nomeAttiva(f) && leggi(c, f) !== null);
    for (const f of rapporti) {
      const a = piano.change.find((x) => x.nome === nomeAttiva(f));
      const spostato = cartella(`${c}^`, a?.nome ?? "")?.includes("/archive/");
      if (a && !spostato && chi !== a.verificatore) errore(`Il rapporto ${corto} deve venire da ${a.verificatore}, non da "${chi}".`);
    }
    if (file.includes(fileRapporto) && chi !== piano.verificatore) errore(`Il rapporto ${corto} deve venire da ${piano.verificatore}, non da "${chi}".`);

    const chiusi = piano.change.flatMap((a) => Array(Math.max(0, fatti(c, a.nome) - fatti(`${c}^`, a.nome))).fill(a));
    if (!file.some(eCodice) && chiusi.length === 0) continue;
    if (chiusi.length !== 1) { errore(`Il commit ${corto} cambia il codice o le spunte e chiude ${chiusi.length} task: deve chiuderne uno.`); continue; }
    const [a] = chiusi;
    ultimo.set(a.nome, c);
    if (chi !== a.implementatore) errore(`Il commit ${corto} deve venire da ${a.implementatore}, non da "${chi}".`);
    if (!avviata.has(a.nome)) errore(`Il commit ${corto} arriva prima dell'avvio di apply per "${a.nome}".`);
    if (approvazione && !discende(c, approvazione)) errore(`Il commit ${corto} è precedente al sì sulle specifiche.`);
  }
  return ultimo;
}

function controllaRapporto(testo, nome, valido) {
  if (testo === null) { errore(`Manca la verifica di ${nome}.`); return; }
  const c = /^Commit verificato: ([0-9a-f]{40})\s*$/m.exec(testo)?.[1];
  if (!c || !valido(c)) errore(`La verifica di ${nome} non riguarda il codice finale.`);
  if (!/^Problemi critici: 0\s*$/m.test(testo)) errore(`La verifica di ${nome} non dichiara zero problemi critici.`);
  if (!/^Controlli non eseguiti: 0\s*$/m.test(testo)) errore(`La verifica di ${nome} dichiara controlli non eseguiti, o non lo dice.`);
}

function controllaChange(piano) {
  const mia = piano.change.find((c) => ramo === `change/${c.nome}`);
  if (!mia) { errore(`Il ramo ${ramo} non corrisponde a nessuna change del piano.`); return; }
  const inizio = git("merge-base", "origin/main", base).trim();
  const approvazione = controllaApprovazione(base, piano, inizio);
  const partenza = git("merge-base", base, head).trim();
  for (const f of differenze(partenza, head)) {
    if (f.startsWith("docs/piani/")) errore(`Il piano non si cambia da qui: ${f}`);
    if (eSpecifica(f) && f !== `openspec/changes/${mia.nome}/tasks.md` && f !== `openspec/changes/${mia.nome}/verifica.md`) errore(`Specifica che non appartiene a questo lavoro: ${f}`);
  }
  if (approvato(base, mia.nome) !== approvato(head, mia.nome)) errore(`"${mia.nome}": la specifica è diversa da quella approvata.`);
  for (const d of mia.dipende) if (!finita(base, d)) errore(`"${mia.nome}" dipende da "${d}", che non è ancora finita.`);
  if (!finita(head, mia.nome)) errore(`"${mia.nome}": ci sono task aperti.`);
  const ultimo = controllaCommit({ ...piano, change: [mia] }, approvazione);
  controllaRapporto(leggiDi(head, mia.nome, "verifica.md"), `"${mia.nome}"`, (c) => c === ultimo.get(mia.nome));
}

function controllaCapitolo(piano) {
  const inizio = git("merge-base", base, head).trim();
  if (inizio !== git("rev-parse", base).trim()) errore("main è andato avanti: riportalo nel ramo del capitolo.");
  if (attive(inizio).length > 0) errore("Su main ci sono change ancora aperte: il capitolo precedente non è chiuso.");
  for (const f of differenze(inizio, head)) if (f.startsWith("docs/piani/") && f !== filePiano && f !== fileRapporto) errore(`Un solo capitolo alla volta: ${f}`);
  const approvazione = controllaApprovazione(head, piano, inizio);
  const ultimo = controllaCommit(piano, approvazione);

  // Il codice entra nel ramo del capitolo solo con l'unione di una change alla volta.
  for (const c of commit("--first-parent", `${base}..${head}`)) {
    const da = genitori(c);
    if (da.length === 1) {
      if (differenze(da[0], c).some(eCodice)) errore(`Il commit ${c.slice(0, 8)} porta codice nel ramo del capitolo senza passare da una change.`);
      continue;
    }
    const portate = piano.change.filter((a) => leggiDi(c, a.nome, "tasks.md") !== leggiDi(da[0], a.nome, "tasks.md"));
    if (portate.length > 1) errore(`L'unione ${c.slice(0, 8)} porta più di una change.`);
  }
  for (const { nome } of piano.change) {
    if (!finita(head, nome)) errore(`"${nome}": ci sono task aperti.`);
    if (!cartella(head, nome)?.includes("/archive/")) errore(`"${nome}" non è archiviata.`);
    controllaRapporto(leggiDi(head, nome, "verifica.md"), `"${nome}"`, (c) => c === ultimo.get(nome));
  }
  for (const nome of attive(head)) if (!piano.change.some((c) => c.nome === nome)) errore(`"${nome}" non è assegnata nel piano.`);
  controllaRapporto(leggi(head, fileRapporto), "tutto il capitolo", (c) => discende(head, c) && discende(c, approvazione ?? inizio) && !differenze(c, head).some(eCodice));
  controllaSpecifichePrincipali();
}

// openspec/specs/ cambia solo nei commit che archiviano, e quelli non fanno altro.
function controllaSpecifichePrincipali() {
  for (const c of commit("--no-merges", `${base}..${head}`)) {
    const file = separa(git("diff-tree", "--no-commit-id", "--name-only", "--no-renames", "-r", "-z", c), "\0");
    const archivia = file.some((f) => f.startsWith("openspec/changes/archive/"));
    if (file.some((f) => f.startsWith("openspec/specs/")) && !archivia) errore(`Il commit ${c.slice(0, 8)} cambia openspec/specs/ senza archiviare.`);
    if (archivia && file.some((f) => !f.startsWith("openspec/"))) errore(`Il commit ${c.slice(0, 8)} archivia e cambia anche altro.`);
  }
}

if (intero && ramo.startsWith("regole/")) {
  for (const f of differenze(git("merge-base", base, head).trim(), head)) if (!eRegola(f)) errore(`Da un ramo regole/ si cambiano solo le regole di lavoro: ${f}`);
} else if (!capitolo || (!intero && !ramo.startsWith("change/"))) {
  errore(`Pull request ammesse: change/<nome> verso capitolo/2.N, capitolo/2.N verso main, regole/<tema> verso main. Qui: ${ramo} verso ${arrivo}.`);
} else {
  const piano = leggiPiano(intero ? head : base);
  if (!piano) errore(`Manca il piano ${filePiano}.`);
  else {
    controllaPiano(piano);
    for (const f of differenze(git("merge-base", base, head).trim(), head).filter(eGiudice)) errore(`I controlli si cambiano solo da un ramo regole/: ${f}`);
    if (problemi.length === 0) (intero ? controllaCapitolo : controllaChange)(piano);
  }
}

if (problemi.length > 0) {
  console.error(`Pull request bloccata:\n${problemi.map((p) => `- ${p}`).join("\n")}`);
  process.exit(1);
}
console.log(intero && capitolo ? `Capitolo ${capitolo} completo: regole rispettate.` : `${ramo}: regole rispettate.`);
