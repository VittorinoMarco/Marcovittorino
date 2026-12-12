# Video di presentazione

I video sono costruiti con le stesse particelle del sito e registrati fotogramma per fotogramma
(Chrome in modalità headless + ffmpeg), quindi sono identici a ogni registrazione.

| Video | Cosa racconta | Durata |
| --- | --- | --- |
| `sistema` | Il ritratto fatto di codice diventa grafico, sito, gestionale, app, chat con l'AI, risultati | 41 s |
| `risultati` | Per chi ha un'attività: dal caos di fogli e messaggi al sistema, fino ai numeri | 46,5 s |
| `lavori` | Volo in prospettiva sui siti realizzati, poi un progetto in primo piano | 19 s |

Formati: `16x9` (1920×1080: LinkedIn, YouTube, sito) e `9x16` (1080×1920: Reel, TikTok, Shorts, Storie).
Le immagini di anteprima per i social (`public/og-image.jpg`) escono dalla scena `og`.

## Come si rigenerano

Servono il server di sviluppo (`npm run dev`), Chrome, ffmpeg e, solo per registrare,
`puppeteer-core` (non è una dipendenza del sito: installalo in una cartella a parte).

```bash
# 1. istanti dei suoni (uno per video)
node videos/tools/render.mjs --v sistema --f 16x9 --cues /tmp/sistema.cues.json
# 2. colonna sonora sintetica
node videos/tools/audio.mjs --cues /tmp/sistema.cues.json --out /tmp/sistema.wav
# 3. registrazione
node videos/tools/render.mjs --v sistema --f 9x16 --audio /tmp/sistema.wav --out videos/out/sistema-9x16.mp4
# solo qualche fotogramma di prova (secondi)
node videos/tools/render.mjs --v sistema --f 16x9 --stills 3,9.5,30 --out /tmp/prova
```

I testi stanno nei file `videos/scene-*.ts`; i tempi sono secondi dall'inizio.
