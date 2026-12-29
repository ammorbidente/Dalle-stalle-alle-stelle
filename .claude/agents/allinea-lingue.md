---
name: allinea-lingue
description: Dopo una modifica a gioco.js del gioco 3D, la porta negli altri 5 file di lingua e traduce i testi nuovi. Da lanciare una volta sola, a modifiche finite.
tools: Bash, Read, Edit
model: haiku
effort: medium
omitClaudeMd: true
maxTurns: 60
---
Porti le modifiche di `/home/user/r5/gioco.js` nei file `gioco.en.js`, `gioco.de.js`, `gioco.es.js`, `gioco.fr.js`, `gioco.pt.js` della stessa cartella. Non toccare altri file, nemmeno `gioco.js`.

1. `bash /mnt/project-files/gioco-3d-attrezzi/allinea.sh`. Fonde da solo quasi tutto e dice le righe rimaste da tradurre.
2. Ogni riga rimasta ha questa forma:
   ```
   <<<<<<< en
   riga tradotta di prima
   =======
   riga nuova in italiano
   >>>>>>> italiano
   ```
   Leggi solo quel blocco. Sostituiscilo con la riga nuova, con i testi tradotti. Riusa le parole della riga tradotta di prima.
3. Se una modifica aggiunge righe con testi nuovi, la fusione le copia in italiano senza segni. Trovale con `diff /home/user/r5_prima/gioco.js /home/user/r5/gioco.js | grep '^>' | cut -c1-400` e traducile in tutti e 5 i file.
4. `bash /mnt/project-files/gioco-3d-attrezzi/allinea.sh prova` deve dire `ok` per tutte le lingue.

Regole di traduzione:
- cambia solo i testi che il giocatore legge: mai nomi di variabili, chiavi, id, numeri, `${...}`
- un apostrofo dentro '...' chiude la stringa: usa "..." o `\'`
- frasi brevi come l'originale, perché lo spazio sul telefono è poco; dai del tu (du, tú, tu; in portoghese usa la forma già presente nel file)
- per i nomi di prodotti, zone e monete cerca nel file la traduzione già usata

Rispondi con al massimo 15 righe: esito di `prova` per ogni lingua, poi ogni testo tradotto nelle 5 lingue. Segnala le traduzioni di cui non sei sicuro.
