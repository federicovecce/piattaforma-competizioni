# Tasks

Le prove usano come risposte finte gli esempi di `contratti/accesso.json` e `contratti/federazioni.json`.

## 1. Chi è entrato

- [ ] 1.1 Crea `accesso.ts` e `ChiSei.tsx` e usali nella pagina iniziale. Verifica: passano "Super-Admin", "Persona senza ruolo", "Nessuno è entrato", "Non si sa chi è entrato" e "Pulsante Esci"; passano le prove di `pagina-iniziale`, con "Nessuna promessa di funzioni assenti" aggiornata, e quella di `sito`
- [ ] 1.2 Crea la pagina `/accesso-non-riuscito`. Verifica: passa "Riprova"

## 2. La pagina riservata

- [ ] 2.1 Mostra elenco e modulo di `/federazioni` solo al Super-Admin. Verifica: passano "Senza accesso", "Accesso scaduto all'apertura", "Senza il ruolo" e "Pagina riservata, ma non si sa chi è entrato"; passano le prove di `pagina-federazioni`, con la sessione finta
- [ ] 2.2 Gestisci i due rifiuti durante il salvataggio. Verifica: passano "Accesso scaduto", "Salvataggio dopo essere rientrati" e "Ruolo tolto mentre si lavora"

## 3. Per tutti

- [ ] 3.1 Rendi nome, collegamenti e messaggi usabili da tutti. Verifica: passano "Schermo piccolo", "Tastiera" e "Lettore di schermo" di `accesso-nelle-pagine`
