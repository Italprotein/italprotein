# Proamina® Storefront · Italprotein

Restyling statico e-commerce del sito www.italprotein.com, con catalogo, carrello, richiesta commerciale via email e pagine in italiano/inglese.

## Installazione

1. Copiare **index.html**, **en-index.html**, **shop.html** e la cartella **assets/** nella radice del repository `Italprotein/italprotein`.
2. Mantenere intatti `CNAME`, `favicon.ico` e gli altri file già presenti nel repository.
3. Pubblicare tramite il meccanismo GitHub Pages già esistente. Verificare `/`, `/shop.html` e `/en-index.html` su desktop e mobile.

## Pagamenti delle buste da 200 g

Il sito statico usa Stripe Payment Links solo per la busta da 200 g. Il barattolo da 1 kg e la confezione da 100 bustine restano in preordine via email. Il cliente deve inviare il messaggio dal proprio programma di posta. Nei carrelli misti il riepilogo del preordine esclude le buste pagabili online.

Il file `assets/pouch-checkout.js` accetta solo i quattro URL pubblici di pagamento. Se mancano o non superano i controlli di formato, il carrello mantiene il preordine via email per tutti i formati. Non inserire mai chiavi API nel repository.

### Configurazione Stripe

Usare un unico prezzo una tantum di 20 EUR per busta, con indirizzo di spedizione obbligatorio per i Paesi serviti. Applicare una sola tariffa per ordine. Configurare i vincoli in Stripe anche se il link viene aperto direttamente.

| Link | Quantità sul checkout Stripe | Spedizione | Totale |
| --- | --- | --- | --- |
| 1 | Fissa a 1 | 20 € | 40 € |
| 2 | Fissa a 2 | 20 € | 60 € |
| 3 | Fissa a 3 | 20 € | 80 € |
| 4 | Iniziale 4, minimo 4, massimo 99 | Gratuita | 20 € per busta |

Verificare su Stripe il prodotto, i limiti di quantità, la tariffa e i totali prima di attivare i link. L’unico articolo acquistabile tramite ogni link è la busta da 200 g. La quantità del gruppo 4+ si modifica su Stripe. Inserire gli URL in ordine, aggiornare la versione dello script nelle nove pagine e verificare la pagina di pagamento ospitata per ogni link. Usare la conferma di Stripe per lo stato del pagamento. Il carrello locale non attesta l’incasso e non viene svuotato al semplice clic.

Eseguire `node --test scripts/test-pouch-checkout.cjs` per controllare soglia, importi iniziali e validazione degli URL. I test usano dati simulati.

## Materiali e immagini

- `assets/img/proamina-1kg.png`: immagine barattolo originale trovata nel Google Drive di Italprotein (`barattolo.png`). Non è una fotografia del nuovo packaging definitivo.
- `assets/img/coffee-proamina-drive.jpg`: immagine cappuccino/sachet già presente nel Drive Italprotein, come fallback editoriale.
- `assets/img/proamina-pouch-200g.svg` e `assets/img/proamina-sachet-5g.svg`: illustrazioni vettoriali e **mockup indicativi**, non rendering di un packaging approvato.
- Fotografia editoriale caricata da Unsplash (Clay Banks): https://unsplash.com/photos/a-cup-of-coffee-sitting-on-top-of-a-kitchen-counter-Sv_3PDNZyQ0 , licenza https://unsplash.com/license . Il sito la usa via URL e ha fallback su un'immagine presente nel progetto.

## Verifiche eseguite

- HTML: 3 prodotti e 4 FAQ su ciascuna versione.
- JavaScript: controllo sintassi con Node.js.
- Test del carrello in Chromium: aggiunta prodotto, conteggio carrello, apertura e chiusura, nessun errore JavaScript osservato.
- Controllo layout a 1440 px e 390 px: nessun overflow orizzontale osservato.

## Avvertenze

Le informazioni tecniche e i claim sui prodotti vanno rivisti con il responsabile regolatorio prima di usare il sito per vendite B2C. Immagini, quantità e condizioni devono essere approvate prima del go-live con checkout reale.
