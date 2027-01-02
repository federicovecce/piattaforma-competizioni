# Design

## Context

Il sito sceglie la pagina dall'indirizzo, in `App.tsx`. `PaginaFederazioni.tsx` mostra, `federazioni.ts` parla con il servizio e riduce ogni risposta a pochi casi. Le prove in `web/prove/` usano risposte finte, prese dal contratto.

## Goals / Non-Goals

**Goals:**

- Lo stesso schema delle federazioni: un file parla con il servizio, un componente mostra.

**Non-Goals:**

- Proteggere i dati: lo fa il servizio. La pagina evita solo di mostrare un modulo che non funzionerebbe.
- Uno stato condiviso fra le pagine, una libreria per gli indirizzi o per l'accesso.

## Decisions

- **Il pattern è la pagina che chiede prima di mostrare (guard).** `PaginaFederazioni` chiede "chi sono?" e sceglie fra quattro casi: in attesa, da far entrare, senza ruolo, Super-Admin. Solo nell'ultimo monta elenco e modulo, che restano il componente di prima. **Costo:** una richiesta in più prima dell'elenco. Alternativa: chiedere subito l'elenco e guardare il rifiuto. Una richiesta in meno, ma non si saprebbero nome e ruolo.
- **`accesso.ts` riduce la risposta a tre casi:** una persona, nessuno, non si sa. Come in `federazioni.ts`, la risposta si controlla prima di usarla e l'attesa massima è 5 secondi.
- **"Non si sa" non porta mai all'accesso.** Con Accessi spento la pagina andrebbe avanti e indietro senza fine.
- **Un componente solo per nome, ruolo, "Entra" ed "Esci"**, `ChiSei.tsx`, usato dalle due pagine, prima del titolo. Non è il menu, che arriva nel 2.6. `/stato` e "Pagina non trovata" non lo usano: devono funzionare anche quando Accessi è spento.
- **"Entra" è un collegamento, "Esci" è un modulo con un pulsante.** Entrare è andare in una pagina; uscire cambia qualcosa, quindi usa `POST`, e il browser segue da solo i passaggi fino a Keycloak. Con `fetch` non li seguirebbe nella pagina.
- **Accesso scaduto durante un salvataggio: si entra in un'altra scheda.** Il cookie è lo stesso per tutte le schede, quindi la prima ritrova l'accesso con i campi ancora pieni. Alternative: andare all'accesso e perdere i testi; salvarli nel browser prima di andare, con altro codice da scrivere e da svuotare.
- **All'apertura invece si va subito all'accesso**, perché non c'è niente da perdere. Se Keycloak si ricorda della persona, lei vede solo la pagina che si ricarica.
- **`federazioni.ts` aggiunge i due rifiuti nuovi** ai casi che conosce già: 401 come caso a parte, 403 fra i rifiuti che mostrano la frase del servizio.
- **Le prove esistenti si adattano, senza togliere controlli.** Quelle di `/federazioni` aggiungono la risposta finta `sessione-super-admin`; in "Tastiera" si passa prima da "Esci". In `pagina-iniziale.spec.ts` il conto dei collegamenti passa da zero al solo "Entra". Anche `sito.spec.ts` e `pagina-iniziale.spec.ts` ricevono una risposta finta, `sessione-assente`: in quelle prove Accessi non c'è.

## Testi

| Caso | Testo |
|---|---|
| Ruolo `super-admin` | Super-Admin |
| Nessun ruolo | nessun ruolo |
| Non si sa chi è entrato | Non riesco a sapere chi è entrato. Ricarica la pagina per riprovare. |
| Pagina riservata | Questa pagina è riservata al Super-Admin. |
| Accesso scaduto | Il tuo accesso è scaduto. Entra di nuovo in un'altra scheda, poi torna qui e premi ancora il pulsante. |
| Entrata non riuscita | Non sei entrato / L'accesso non ha funzionato. Riprova fra poco. |

## Risks / Trade-offs

- [Dopo "Esci" il pulsante Indietro può far rivedere la pagina com'era] → mostra testi già letti dalla stessa persona; ogni richiesta nuova viene rifiutata.
- [Nella seconda scheda si può entrare con un altro nome] → la prima mostra ancora il nome di prima fino a che non si ricarica. Il servizio usa sempre chi è entrato davvero.
- [Chi cambia il codice nel proprio browser può far comparire il modulo] → il servizio rifiuta comunque: è provato in `accesso-servizio`.
