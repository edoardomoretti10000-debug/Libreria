# La nostra libreria

Sito statico + una funzione (`api/gemini.js`) che parla con Gemini. Nessuna build.

## 1. Creare la chiave Gemini (gratis)
1. Vai su https://aistudio.google.com/apikey e accedi con un account Google.
2. Premi "Create API key" (o "Crea chiave API") e copia la chiave.

## 2. Pubblicare su Vercel
1. Carica questa cartella su GitHub (oppure usa `npx vercel --prod` dentro la cartella).
2. Su vercel.com: "Add New > Project", importa il repository. Framework "Other", nessun Build Command.
3. Prima di fare Deploy: Settings > Environment Variables, aggiungi
   - `GEMINI_API_KEY` = la tua chiave
   - (facoltativo) `GEMINI_MODEL` = nome del modello, se vuoi cambiarlo (default `gemini-2.5-flash`)
4. Deploy. Se aggiungi la chiave dopo, fai "Redeploy".

## Come funziona
- I libri sono in `books.json` e si caricano al primo avvio.
- Libri aggiunti/modificati e "In lettura" restano nel browser di ogni telefono (non si sincronizzano).
- "Cosa leggere oggi?" usa Gemini tramite `/api/gemini`.
- "Un libro che non ho" apre Google Maps (biblioteche e librerie vicine) e una ricerca Google.
- Chiunque abbia il link può usare la funzione e consumare la quota gratuita: non diffondetelo.
