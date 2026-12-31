# Piattaforma competizioni

La piattaforma aiuta le federazioni sportive a gestire atleti, gare e iscrizioni in un unico posto.

Questo documento dice che cosa fa, per chi e che cosa resta fuori. Il dettaglio di ogni funzione si decide quando la si costruisce.

## Il problema

Una federazione sportiva riunisce i club e gli atleti di uno sport e organizza le loro gare. Oggi molte federazioni lavorano con fogli di calcolo e moduli da compilare. I dati sono sparsi in tanti file e nessuno ha una visione unica.

Così domande semplici diventano difficili: chi è iscritto alla gara, chi ha pagato, qual è la classifica. La piattaforma raccoglie tutto in un solo sito, dove ognuno trova ciò che gli serve.

## Chi usa la piattaforma

Ogni persona entra con il suo account, cioè il suo accesso personale al sito. Ha un ruolo, che stabilisce che cosa può fare.

| Ruolo | Che cosa può fare |
|---|---|
| Super-Admin | Gestisce l'intera piattaforma e aggiunge le nuove federazioni. |
| Amministratore della federazione | Gestisce la propria federazione, con i suoi club e i suoi giudici. |
| Organizzatore di gara | Crea le gare, apre le iscrizioni e le segue. |
| Responsabile di club | Segue gli atleti del proprio club e li iscrive alle gare. |
| Atleta | Vede le gare in programma, si iscrive, paga e guarda i risultati. |
| Giudice | Inserisce i risultati della gara. |

## Il percorso principale

Dalla nuova federazione alla classifica, un passo alla volta.

| Passo | Chi agisce | Che cosa fa | Che cosa ottiene |
|---|---|---|---|
| 1 | Super-Admin | Aggiunge una nuova federazione. | La federazione ha il suo spazio, separato dagli altri. |
| 2 | Amministratore della federazione | Registra i club e i giudici. | La federazione è pronta a organizzare gare. |
| 3 | Organizzatore di gara | Crea una gara e apre le iscrizioni. | La gara compare fra quelle in programma. |
| 4 | Atleta | Sceglie una gara, si iscrive e paga. | Ha il suo posto nella gara. |
| 5 | Giudice | Inserisce i risultati della gara. | La classifica si aggiorna. |
| 6 | Atleta | Apre la classifica. | Vede la sua posizione. |

Al passo 4 può agire anche il responsabile di club, che iscrive i propri atleti.

## Le regole del prodotto

Valgono per tutta la piattaforma. Ogni funzione nuova le deve rispettare.

1. **Dati separati.** Più federazioni usano la stessa piattaforma e nessuna vede i dati delle altre.
2. **L'atleta fa da solo.** Ogni atleta può avere il suo account. Vede le gare in programma, si iscrive e paga da solo.
3. **Ognuno per sé.** Un atleta agisce solo per sé: non può iscrivere un altro atleta.
4. **Anche il club può iscrivere.** Un club può iscrivere i propri atleti.
5. **Chi paga la quota.** La quota è il prezzo dell'iscrizione. La paga l'atleta, oppure il club quando è il club a iscriverlo.
6. **Una sola federazione.** Un atleta sta in una sola federazione, con un solo account. Il passaggio a un'altra federazione non è previsto.
7. **I minorenni.** Per un atleta minorenne agisce il tutore, cioè il genitore o l'adulto che ne è responsabile.

## Che cosa resta fuori

Queste cose non fanno parte del prodotto descritto qui:

- i pagamenti con soldi veri: si paga solo in prova;
- un'app da installare sul telefono;
- i risultati in diretta, mentre la gara è in corso;
- i certificati medici;
- le fatture alle federazioni per l'uso della piattaforma;
- le gare a squadre e i tornei fatti di più gare;
- gli avvisi automatici.
