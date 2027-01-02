# Tasks

## 1. Le prove che ci sono già

- [ ] 1.1 Fai entrare come Super-Admin le prove delle federazioni: `AccessoDiProva` in xUnit, `entraCome` in `federazioni-servizio.spec.ts`, anche dopo i riavvii. Verifica: tutte le prove delle federazioni passano, ancora senza protezione

## 2. La protezione

- [ ] 2.1 Riserva elenco e creazione al Super-Admin, con i due rifiuti del contratto dell'accesso. Verifica: passano "Senza accesso", "Senza il ruolo" e, in xUnit, "Rifiuto prima dei controlli"; le prove di prima passano ancora
- [ ] 2.2 Prova chi si finge un altro. Verifica: passano "Ruolo inventato" e "Porta d'ingresso saltata", che chiama Accessi da un altro container
