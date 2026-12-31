#!/usr/bin/env bash
# Prova dei controlli su un repository temporaneo, con OpenSpec vero.
set -u
QUI=$(cd "$(dirname "$0")" && pwd); OS=${OPENSPEC:-openspec}; export OPENSPEC_TELEMETRY=0
T=$(mktemp -d); cd "$T" || exit 2; trap 'rm -rf "$T"' EXIT; ko=0; n=0
git init -q .; git symbolic-ref HEAD refs/heads/main; git config user.name prova; git config user.email prova@example.invalid
$OS init --tools claude --scope project --no-animation . >/dev/null 2>&1; echo ciao > README.md
git add -A; git commit -qm inizio; git update-ref refs/remotes/origin/main main

attendi() { # atteso(0|1) descrizione base ramo arrivo nome-del-ramo [testo atteso]
  n=$((n+1)); out=$(node "$QUI/controlla-change.mjs" "$3" "$4" "$5" "$6" 2>&1); e=$?
  if [ $e = "$1" ] && { [ -z "${7:-}" ] || grep -qF -- "$7" <<<"$out"; }; then echo "ok    $2"
  else echo "KO    $2 (uscita $e)"; echo "$out"; ko=1; fi; }
sostituisci() { perl -pi -e "$1" "$2"; }
spec() { $OS new change "$1" >/dev/null 2>&1; mkdir -p "openspec/changes/$1/specs/$1"
  printf '## Why\n\nServe un elenco della federazione, oggi assente.\n\n## What Changes\n\n- Elenco\n\n## Impact\n\n- Anagrafiche\n' > "openspec/changes/$1/proposal.md"
  printf '## Purpose\n\nMostrare i dati della federazione alle persone che possono vederli.\n\n## ADDED Requirements\n\n### Requirement: %s\nThe system SHALL mostrare i dati.\n\n#### Scenario: Elenco\n- **GIVEN** un club\n- **WHEN** apro la pagina\n- **THEN** lo vedo\n' "$1" > "openspec/changes/$1/specs/$1/spec.md"
  printf '## 1. Lavoro\n\n- [ ] 1.1 Tabella\n- [ ] 1.2 Pagina\n' > "openspec/changes/$1/tasks.md"; }
riga() { echo "| \`$1\` | $2 | \`implementatore-$1\` | \`verificatore-$1\` |"; }
P=docs/piani/capitolo-2.7.md
piano() { mkdir -p docs/piani; { printf '# Piano\n\n| Change | Dipende da | Implementatore | Verificatore |\n|---|---|---|---|\n'; cat; printf '\nVerificatore del capitolo: `verificatore-capitolo`\n'; } > $P; }
approva() { printf '\nSpecifiche approvate: %s\n' "$(git rev-parse HEAD)" >> $P; salva approvate; }
chiudi() { sostituisci "s/- \[ \] $2/- [x] $2/" "openspec/changes/$1/tasks.md"; }
rapporto() { printf 'Commit verificato: %s\nProblemi critici: %s\nControlli non eseguiti: 0\n' "$2" "${3:-0}" > "$1"; }
salva() { git add -A; git commit -qm "$1" ${2:+-m "Agente: $2"}; }
avvia() { git commit -q --allow-empty -m avvio -m "Apply: ready ${2:-0}/2
Agente: implementatore-$1"; }
verifica() { rapporto "openspec/changes/$1/verifica.md" "$(git rev-parse HEAD)"; salva verifica "verificatore-$1"; }
lavora() { avvia "$1"; mkdir -p src; echo 1 > "src/$1-a.cs"; chiudi "$1" 1.1; salva t1 "implementatore-$1"; echo 2 > "src/$1-b.cs"; chiudi "$1" 1.2; salva t2 "implementatore-$1"; verifica "$1"; }
C=capitolo/2.7
cambio() { attendi "$1" "$2" $C "$3" $C "change/${4:-club}" "${5:-}"; }
intero() { attendi "$1" "$2" main "$3" main $C "${4:-}"; }

# Il piano e il primo sì
git switch -qc a main; mkdir src; echo 1 > src/a.cs; salva x
attendi 1 "codice da un ramo qualsiasi verso main" main a main a "Pull request ammesse"
intero 1 "capitolo senza piano" a "Manca il piano"
git switch -qc $C main; spec club; spec atleti; spec tessere
{ riga club nessuna; riga atleti '`club`'; riga tessere '`atleti`'; } | piano; salva piano
intero 1 "tutto in sequenza senza motivo" $C "niente procede in parallelo"
{ riga club nessuna; riga atleti nessuna; riga tessere '`club`, `atleti`'; } | piano; salva piano
$OS validate --all --strict >/dev/null 2>&1 && echo "ok    openspec validate accetta le specifiche" || { echo "KO    validate"; ko=1; }
git switch -qc s1 $C; sostituisci 's/verificatore-club/implementatore-club/' $P; salva x
intero 1 "chi scrive verifica se stesso" s1 "verificata da chi la scrive"
git switch -qc s2 $C; sostituisci 's/implementatore-atleti/implementatore-club/' $P; salva x
intero 1 "un solo implementatore per due change" s2 "ha più di una change"
git switch -qc s3 $C; sostituisci 's/`club`, `atleti`/club/' $P; salva x
intero 1 "riga del piano scritta male" s3 "riga non riconosciuta"
git switch -qc s4 $C; sostituisci 's/`verificatore-capitolo`/`implementatore-club`/' $P; salva x
intero 1 "il capitolo verificato da chi ha scritto" s4 "ha scritto codice"
git switch -qc s5 $C; lavora club
cambio 1 "codice prima del primo sì" s5 club "Specifiche approvate"
git switch -qc s6 $C; mkdir -p openspec/changes/a-mano; echo '- [ ] 1.1 x' > openspec/changes/a-mano/tasks.md; { riga a-mano nessuna; riga club nessuna; } | piano; salva x; approva; echo x > src.cs; salva x
intero 1 "change scritta a mano, senza openspec new change" s6 "non è nata"
git switch -q $C; git switch -qc presto $C; approva
git switch -qc prestissimo $C; lavora club
git switch -qc s7 presto; git merge -q --no-ff -m x prestissimo
attendi 1 "codice cominciato prima di registrare il primo sì" presto prestissimo $C change/club "precedente al sì"
git switch -q $C; approva

# Due change in parallelo
git switch -qc change/club $C; lavora club
git switch -qc change/atleti $C; lavora atleti
cambio 0 "change club" change/club
cambio 0 "change atleti, aperta nello stesso momento" change/atleti atleti
git switch -qc t1 $C; lavora tessere
cambio 1 "dipendenza non ancora finita" t1 tessere "non è ancora finita"
git switch -qc e1 change/club; echo 3 > src/club-b.cs; salva ritocco implementatore-club
cambio 1 "codice cambiato senza chiudere un task" e1 club "chiude 0 task"
git switch -qc e2 change/club; sostituisci 's/\[x\] 1.2/[ ] 1.2/' openspec/changes/club/tasks.md; salva riapre; echo 3 > src/club-b.cs; chiudi club 1.2; salva corregge implementatore-club
cambio 1 "correzione senza ripetere la verifica" e2 club "non riguarda il codice finale"
verifica club; cambio 0 "correzione verificata di nuovo" e2
git switch -qc unita $C; git merge -q --no-ff -m club change/club; git switch -qc e2b; sostituisci 's/\[x\] 1.2/[ ] 1.2/' openspec/changes/club/tasks.md; salva riapre; avvia club 1; echo 4 > src/club-b.cs; chiudi club 1.2; salva corregge implementatore-club; verifica club
attendi 0 "correzione di una change già unita" unita e2b $C change/club
git switch -qc e2c $C; avvia club; mkdir -p docs; echo a > docs/prodotto.md; chiudi club 1.1; salva t implementatore-club; echo b >> docs/prodotto.md; chiudi club 1.2; salva t implementatore-club; verifica club
cambio 0 "change di soli documenti" e2c
echo c >> docs/prodotto.md; salva ritocco; cambio 1 "documento cambiato dopo la verifica" e2c club "chiude 0 task"
git switch -qc e3 $C; avvia club; mkdir -p src; echo 1 > src/x.cs; chiudi club 1.1; chiudi club 1.2; salva t implementatore-club; verifica club
cambio 1 "due task in un commit" e3 club "chiude 2 task"
git switch -qc e4 $C; avvia club; chiudi club 1.1; salva t; chiudi club 1.2; salva t implementatore-club; verifica club
cambio 1 "spunte senza firma" e4 club "deve venire da implementatore-club"
git switch -qc e5 change/club; sostituisci 's/mostrare/nascondere/' openspec/changes/club/specs/club/spec.md; salva x
cambio 1 "specifica cambiata insieme al codice" e5 club "non appartiene a questo lavoro"
git switch -qc e6 change/club; sostituisci 's/1.2 Pagina/1.2 Altro/' openspec/changes/club/tasks.md; salva x
cambio 1 "testo dei task cambiato" e6 club "diversa da quella approvata"
git switch -qc e7 change/club; rapporto openspec/changes/club/verifica.md "$(git rev-parse HEAD~1)" 2; salva x verificatore-club
cambio 1 "verifica con problemi critici" e7 club "zero problemi critici"
git switch -qc e8 change/club~1; cambio 1 "senza verifica" e8 club "Manca la verifica"
rapporto openspec/changes/club/verifica.md "$(git rev-parse HEAD)"; salva v implementatore-club
cambio 1 "rapporto firmato da chi ha scritto" e8 club "deve venire da verificatore-club"
git switch -qc e9 $C; mkdir -p src; echo 1 > src/k.cs; chiudi club 1.1; salva t implementatore-club
cambio 1 "codice senza avviare apply" e9 club "prima dell'avvio di apply"
cambio 1 "task ancora aperti" e9 club "ci sono task aperti"
git switch -qc e10 change/club; mkdir -p docs/app; echo 1 > docs/app/server.mjs; salva x implementatore-club
cambio 1 "codice nascosto fra i documenti" e10 club "chiude 0 task"

# Il capitolo si ricompone
git switch -q $C; git merge -q --no-ff -m club change/club; git merge -q --no-ff -m atleti change/atleti && echo "ok    le due change si uniscono senza conflitti"
git switch -qc change/tessere $C; lavora tessere
cambio 0 "change dipendente, dopo le altre" change/tessere tessere
intero 1 "capitolo con una change aperta" $C '"tessere": ci sono task aperti'
git switch -qc f1 $C; lavora tessere
intero 1 "codice scritto sul ramo del capitolo" f1 "senza passare da una change"
git switch -q $C; git merge -q --no-ff -m tessere change/tessere; PRIMA=$(git rev-parse HEAD)
intero 1 "capitolo senza verifica d'insieme" $C "Manca la verifica di tutto il capitolo"
R=docs/piani/capitolo-2.7-verifica.md
git switch -qc f2 $C; rapporto $R "$PRIMA"; salva v implementatore-club
intero 1 "verifica d'insieme firmata da chi ha scritto" f2 "deve venire da verificatore-capitolo"
git switch -q $C; rapporto $R "$PRIMA"; salva v verificatore-capitolo
intero 1 "change non archiviate" $C "non è archiviata"
VERIFICATO=$(git rev-parse HEAD)
for c in club atleti tessere; do $OS archive $c --yes >/dev/null 2>&1; done; salva archivio
intero 0 "capitolo intero, archiviato nella stessa pull request" $C
$OS validate --archived >/dev/null 2>&1 && $OS validate --all --strict >/dev/null 2>&1 && echo "ok    openspec validate dopo l'archivio" || { echo "KO    validate dopo l'archivio"; ko=1; }
git switch -qc f3 $C; echo altro >> openspec/specs/club/spec.md; salva x
intero 1 "specifiche principali cambiate a mano" f3 "senza archiviare"
git switch -qc f4 $C; echo piano > docs/piani/capitolo-2.8.md; salva x
intero 1 "due capitoli nella stessa pull request" f4 "Un solo capitolo alla volta"
git switch -qc f5 $C; git switch -qc lato $C; echo z >> README.md; salva doc; git switch -q f5
git merge -q --no-ff --no-commit lato 2>/dev/null; echo vecchio > src/club-a.cs; salva unione
intero 1 "codice nascosto in un'unione" f5 "modifiche fatte a mano"

# Le regole cambiano mentre il capitolo è aperto
git switch -qc nuove main; echo regola >> CLAUDE.md; salva regola; git switch -qc h1 $C; git merge -q --no-ff -m main nuove
attendi 1 "main aggiornato senza riprovare il capitolo" nuove h1 main $C "non riguarda il codice finale"
rapporto $R "$(git rev-parse HEAD)"; salva v verificatore-capitolo
attendi 0 "main aggiornato e capitolo riprovato" nuove h1 main $C
git switch -qc h2 $C; mkdir -p controlli; echo x > controlli/x.mjs; salva x
intero 1 "controlli cambiati dal capitolo" h2 "solo da un ramo regole/"

# Un difetto trovato dopo l'archiviazione
git switch -qc f6 $C; git revert --no-edit HEAD >/dev/null 2>&1; git switch -qc f6b; sostituisci 's/\[x\] 1.2/[ ] 1.2/' openspec/changes/club/tasks.md; salva riapre
echo 9 > src/club-b.cs; chiudi club 1.2; salva corregge implementatore-club; verifica club; git switch -q f6; git merge -q --no-ff -m corretta f6b
rapporto $R "$(git rev-parse HEAD)"; salva v verificatore-capitolo; for c in club atleti tessere; do $OS archive $c --yes >/dev/null 2>&1; done; salva archivio
intero 0 "difetto corretto dopo l'archiviazione" f6

# Una specifica corretta a metà capitolo, con un nuovo sì
git switch -qc g "$PRIMA"; sostituisci 's/una pagina/la pagina/; s/apro la pagina/apro la pagina dei club/' openspec/changes/club/specs/club/spec.md; salva "specifica corretta"
rapporto $R "$(git rev-parse HEAD)"; salva v verificatore-capitolo
intero 1 "specifica corretta senza un nuovo sì" g "diversa da quella approvata"
git reset -q --hard HEAD~1; approva; rapporto $R "$(git rev-parse HEAD)"; salva v verificatore-capitolo; for c in club atleti tessere; do $OS archive $c --yes >/dev/null 2>&1; done; salva archivio
intero 0 "specifica corretta e approvata di nuovo" g

# Le regole di lavoro hanno una strada loro
git switch -qc regole/x main; echo x >> CLAUDE.md; salva x; attendi 0 "solo regole" main regole/x main regole/x
mkdir -p src; echo 1 > src/a.cs; salva x; attendi 1 "applicazione nascosta fra le regole" main regole/x main regole/x "solo le regole di lavoro"

# Un capitolo, un commit
git switch -q main; git merge -q --squash $C >/dev/null; git commit -qm "Capitolo 2.7"; [ "$(git rev-list --count main)" = 2 ] && [ -z "$(git diff main $C)" ] && echo "ok    su main c'è un solo commit per il capitolo" || { echo "KO    squash"; ko=1; }
git update-ref refs/remotes/origin/main main; git switch -qc capitolo/2.8 main; P=docs/piani/capitolo-2.8.md; spec gare; spec calendario; { riga gare nessuna; riga calendario nessuna; } | piano; salva piano; approva
git switch -qc change/gare; lavora gare; attendi 0 "il capitolo seguente riparte da main" capitolo/2.8 change/gare capitolo/2.8 change/gare
[ $ko = 0 ] && echo "Tutte le prove sono andate come previsto: $n casi, più quelle su OpenSpec e Git."; exit $ko
