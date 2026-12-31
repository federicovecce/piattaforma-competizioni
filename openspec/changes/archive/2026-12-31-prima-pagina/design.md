# Design

## Context

Il progetto React e le prove nel browser arrivano da `progetto-del-sito`. Le pagine sono due e nessuna ha dati da caricare.

## Goals / Non-Goals

**Goals:**

- Il codice più breve che rispetta la specifica, leggibile da chi vede React per la prima volta.

**Non-Goals:**

- Un sistema di stili o di componenti: arriva con l'aspetto del sito, nel capitolo 2.6.

## Decisions

- **Due componenti, uno per pagina, e una scelta fatta guardando l'indirizzo.** Alternativa: una libreria per la navigazione. Con due pagine sarebbe uno strumento in più senza vantaggi; si valuta quando le pagine aumentano.
- **Un solo file di stile, con i caratteri del sistema.** Nessuna richiesta a siti esterni.
- **Una prova per ogni esempio della specifica**, con lo stesso nome, così il legame si vede.

## Risks / Trade-offs

- [Per un indirizzo inesistente il server risponde comunque "tutto bene" (codice 200)] → chi usa il sito vede la pagina giusta; il codice corretto si imposta quando il sito va online, nella Parte 3.
