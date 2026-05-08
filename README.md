# Forever

**Forever** is a small “random alphabet” game: set a word length, then press **Shuffle** again and again until the random letters match the target word.

## How to play

- **Length**: choose 2–12
- **Target**
  - **Pick for me**: the game picks a target word (from a tiny built-in list)
  - **I choose**: type your own target word (A–Z only, must match the length)
- Press **Shuffle** until you match.
- Optional: turn on **Auto** to watch the loop run fast.

## Run it

Open `index.html` in your browser.

If you want a local server (recommended), from this folder run:

```bash
python -m http.server 5173
```

Then open `http://localhost:5173`.

## Customize

Add/replace words inside `app.js` in the `WORDS` object.

