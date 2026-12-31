#!/bin/bash
# Prova dei controlli su un repository temporaneo, con OpenSpec vero.
set -u
QUI=$(cd "$(dirname "$0")" && pwd); OS=${OPENSPEC:-openspec}; export OPENSPEC_TELEMETRY=0
T=$(mktemp -d); cd "$T"; trap 'rm -rf "$T"' EXIT; ko=0; n=0
git init -q -b main .; git config user.name prova; git config user.email prova@example.invalid
$OS init --tools claude --scope project --no-animation . >/dev/null 2>&1; echo ciao > README.md
git add -A; git commit -qm inizio
attendi() { # atteso(0|1) descrizione base ramo arrivo nome-del-ramo [testo]
  n=$((n+1)); out=$(node "$QUI/controlla-change.mjs" "$3" "$4" "$5" "$6" 2>&1); e=$?
  if [ $e = "$1" ] && { [ -z "${7:-}" ] || grep -qF -- "$7" <<<"$out"; }; then echo "ok    $2"; else echo "KO    $2 (uscita $e)"; echo "$out"; ko=1; fi; }
spec() { $OS new change $1 >/dev/null 2>&1; mkdir -p openspec/changes/$1/specs/$1
  printf '## Why\n\nServe un elenco della federazione, oggi assente.\n\n## What Changes\n\n- Elenco\n\n## Impact\n\n- Anagrafiche\n' > openspec/changes/$1/proposal.md
  printf '## Purpose\n\nMostrare i dati della federazione alle persone che possono vederli.\n\n## ADDED Requirements\n\n### Requirement: %s\nThe system SHALL mostrare i dati.\n\n#### Scenario: Elenco\n- **GIVEN** un club\n- **WHEN** apro la pagina\n- **THEN** lo vedo\n' "$1" > openspec/changes/$1/specs/$1/spec.md
  printf '## 1. Lavoro\n\n- [ ] 1.1 Tabella\n- [ ] 1.2 Pagina\n' > openspec/changes/$1/tasks.md; }
riga() { echo "| \`$1\` | $2 | \`implementatore-$1\` | \`verificatore-$1\` |"; }
piano() { mkdir -p docs/piani; { printf '# Piano\n\n| Change | Dipende da | Implementatore | Verificatore |\n|---|---|---|---|\n'; cat; } > docs/piani/capitolo-$1.md; }
chiudi() { sed -i "s/- \[ \] $2/- [x] $2/" openspec/changes/$1/tasks.md; }
rapporto() { printf 'Commit verificato: %s\nProblemi critici: %s\nControlli non eseguiti: 0\n' "$2" "${3:-0}" > "$1"; }
salva() { git add -A; git commit -qm "$1" ${2:+-m "Agente: $2"}; }
lavora() { # change: due task e verifica
  mkdir -p src; echo 1 > src/$1-a.cs; chiudi $1 1.1; salva t1 implementatore-$1; echo 2 > src/$1-b.cs; chiudi $1 1.2; salva t2 implementatore-$1
  rapporto openspec/changes/$1/verifica.md $(git rev-parse HEAD); salva verifica verificatore-$1; }

# Specifica e piano
git switch -qc a main; mkdir src; echo 1 > src/a.cs; salva x
attendi 1 "codice diretto verso main" main a main a "solo dal ramo capitolo"
attendi 1 "codice senza piano approvato" main a capitolo/2.7 change/club "non è ancora approvato"
git switch -qc b main; mkdir -p openspec/changes/a-mano; echo '- [ ] 1.1 x' > openspec/changes/a-mano/tasks.md; riga a-mano nessuna | piano 2.7; echo 'Perché in sequenza: una sola funzione molto piccola.' >> docs/piani/capitolo-2.7.md; salva x
attendi 1 "change scritta a mano, senza openspec new change" main b main b "non è nata"
git switch -qc spec main; spec club; spec atleti; spec tessere; salva spec
attendi 1 "specifiche senza piano" main spec main spec "non è assegnata in nessun piano"
{ riga club nessuna; riga atleti '`club`'; riga tessere '`atleti`'; } | piano 2.7; salva piano
attendi 1 "tutto in sequenza senza motivo" main spec main spec "niente procede in parallelo"
{ riga club nessuna; riga atleti nessuna; riga tessere '`club`, `atleti`'; } | piano 2.7; salva piano
attendi 0 "specifiche e piano con due change in parallelo" main spec main spec
git switch -qc s2 spec; sed -i 's/verificatore-club/implementatore-club/' docs/piani/capitolo-2.7.md; salva x
attendi 1 "chi scrive verifica se stesso" main s2 main s2 "verificata da chi la scrive"
git switch -qc s3 spec; sed -i 's/implementatore-atleti/implementatore-club/' docs/piani/capitolo-2.7.md; salva x
attendi 1 "un solo implementatore per due change" main s3 main s3 "ha più di una change"
git switch -qc s4 spec; spec gare; riga gare nessuna | piano 2.8; echo 'Perché in sequenza: una sola funzione molto piccola.' >> docs/piani/capitolo-2.8.md; salva x
attendi 1 "due capitoli aperti insieme" main s4 main s4 "Un solo capitolo alla volta"
$OS validate --all --strict >/dev/null 2>&1 && echo "ok    openspec validate accetta le specifiche" || { echo "KO    validate"; ko=1; }
git switch -q main; git merge -q --no-ff -m approvata spec; git branch capitolo/2.7

# Due change in parallelo, da due copie di lavoro
C=capitolo/2.7
git switch -qc change/club $C; lavora club
git switch -qc change/atleti $C; lavora atleti
attendi 0 "change club" $C change/club $C change/club
attendi 0 "change atleti, aperta nello stesso momento" $C change/atleti $C change/atleti
git switch -qc t1 $C; lavora tessere
attendi 1 "dipendenza non ancora finita" $C t1 $C change/tessere "non è ancora finita"
git switch -qc e change/club; echo 3 > src/club-b.cs; salva ritocco implementatore-club
attendi 1 "codice cambiato senza chiudere un task" $C e $C change/club "chiude 0 task"
git switch -qc f $C; mkdir -p src; echo 1 > src/x.cs; chiudi club 1.1; chiudi club 1.2; salva t implementatore-club; rapporto openspec/changes/club/verifica.md $(git rev-parse HEAD); salva v verificatore-club
attendi 1 "due task in un commit" $C f $C change/club "chiude 2 task"
git switch -qc g change/club; sed -i 's/mostrare/nascondere/' openspec/changes/club/specs/club/spec.md; salva x
attendi 1 "specifica cambiata insieme al codice" $C g $C change/club "non si cambia insieme"
git switch -qc h change/club; sed -i 's/1.2 Pagina/1.2 Altro/' openspec/changes/club/tasks.md; salva x
attendi 1 "testo dei task cambiato" $C h $C change/club "diverso da quello approvato"
git switch -qc i change/club; rapporto openspec/changes/club/verifica.md $(git rev-parse HEAD~1) 2; salva x verificatore-club
attendi 1 "verifica con problemi critici" $C i $C change/club "zero problemi critici"
git switch -qc j change/club~1; attendi 1 "senza verifica" $C j $C change/club "Manca la verifica"
rapporto openspec/changes/club/verifica.md $(git rev-parse HEAD); salva v implementatore-club
attendi 1 "rapporto firmato da chi ha scritto" $C j $C change/club "deve venire da verificatore-club"
git switch -qc k $C; mkdir -p src; echo 1 > src/k.cs; chiudi club 1.1; salva t implementatore-atleti
attendi 1 "codice di un agente non assegnato" $C k $C change/club "deve venire da implementatore-club"
attendi 1 "task ancora aperti" $C k $C change/club "task aperti 1"

# Il capitolo si ricompone
git switch -q $C; git merge -q --no-ff -m club change/club; git merge -q --no-ff -m atleti change/atleti && echo "ok    le due change si uniscono senza conflitti"
git switch -qc change/tessere $C; lavora tessere
attendi 0 "change dipendente, dopo le altre" $C change/tessere $C change/tessere
git switch -q $C; attendi 1 "capitolo intero con una change aperta" main $C main $C '"tessere": task aperti'
git merge -q --no-ff -m tessere change/tessere
attendi 1 "capitolo senza verifica d'insieme" main $C main $C "Manca la verifica: docs/piani"
rapporto docs/piani/capitolo-2.7-verifica.md $(git rev-parse HEAD); salva "verifica capitolo" verificatore-capitolo
attendi 0 "capitolo intero verso main" main $C main $C
git switch -qc u $C; git reset -q --hard HEAD~1; git merge -q --no-ff --no-commit main 2>/dev/null; git switch -qc w main; echo z >> README.md; salva doc; git switch -q u
git merge -q --no-ff --no-commit w 2>/dev/null; echo nascosto > src/n.cs; salva unione
attendi 1 "codice nascosto in un commit di unione" main u main $C "commit di unione"

# Chiusura
git switch -qc m main; $OS archive club --yes --no-validate >/dev/null 2>&1; salva x
attendi 1 "archiviata con task aperti" main m main m "non si può archiviare"
git switch -qc l main; echo x >> CLAUDE.md; salva x
attendi 1 "regole cambiate senza change" main l main l "solo dal ramo capitolo"
git switch -q main; git merge -q --no-ff -m "capitolo 2.7" $C
git switch -qc p main; for c in club atleti tessere; do $OS archive $c --yes >/dev/null 2>&1; done; salva archivio
attendi 0 "archiviazione delle tre change" main p main p
$OS validate --archived >/dev/null 2>&1 && $OS validate --all --strict >/dev/null 2>&1 && echo "ok    openspec validate dopo l'archivio" || { echo "KO    validate dopo l'archivio"; ko=1; }
git switch -qc q main; echo altro >> openspec/specs/x.md 2>/dev/null || { mkdir -p openspec/specs; echo altro > openspec/specs/x.md; }; salva x
attendi 1 "specifiche principali cambiate a mano" main q main q "solo quando si archivia"
[ $ko = 0 ] && echo "Tutte le prove sono andate come previsto: $n casi più 3 di OpenSpec e Git."; exit $ko
