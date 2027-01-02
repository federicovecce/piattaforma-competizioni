# Tasks

## 1. Il contratto

- [ ] 1.1 Sposta in `web/prove/contratto.ts` le funzioni che cercano gli sbagli in un contratto, con l'elenco degli esempi attesi come parametro. Verifica: le prove di `contratto-delle-federazioni.spec.ts` passano tutte, senza cambiare ciò che controllano
- [ ] 1.2 Crea `contratti/accesso.json` con gli esempi della sessione, dell'entrata e dell'uscita, e la prova che li cerca. Verifica: passano le prove "Chi è entrato", "Nessuno è entrato" ed "Entrata e uscita"
- [ ] 1.3 Aggiungi i tre rifiuti. Verifica: passano le prove "Accesso mancante", "Ruolo mancante", "Richiesta da un altro sito", "Manca un esempio dell'accesso" e "Rifiuto scritto in un altro modo"
