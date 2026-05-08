# Chance

**Chance** is an atmospheric random-alphabet game built around one idea:
meaning appears when random pieces align in the right order.
You choose a word length and keep shuffling random letters until they match a hidden target word.

<img width="1911" height="953" alt="image" src="https://github.com/user-attachments/assets/aa4f43ff-6870-4123-8fa4-b85470f1e49d" />

---

<img width="1311" height="953" alt="image" src="https://github.com/user-attachments/assets/0256e836-55f1-4a94-a81a-69ae1c3a6fb2" />

---

<img width="1199" height="956" alt="image" src="https://github.com/user-attachments/assets/94254efd-5d3b-41f5-b281-953bce2b7581" />


---

## Core concept

Each alphabet is treated like an atom.

- A random set of letters has no stable meaning.
- A specific arrangement becomes a word.
- In the same metaphor, atoms arrange into life, identity, and consciousness.

The game visualizes probability, rarity, and emergence: how unlikely it is for a specific pattern to appear by chance.

---

## Story and background

This project comes from a personal worldview:

- We are made from the same matter, even if we appear in different forms (human, animal, sea, sky, earth).
- Matter cycles through life and death continuously.
- What is consumed returns to the chain, and eventually everything is reused in another form.
- Atoms are always moving between living and non-living structures in a never-ending loop.

The central emotional idea is:
before a meaningful arrangement exists, there is only scattered randomness.
When arrangement happens, consciousness appears.
When arrangement breaks, the parts continue, but the exact self dissolves.

So the game is not only about words.
It is a metaphor for identity, mortality, and the cosmic recycling loop.

---

## Gameplay

- Set **Length** (2-12).
- Choose **Target mode**:
  - **Pick for me** (system selects a target word),
  - **I choose** (you type a custom target word).
- Choose **Word source**:
  - **Dictionary API (huge)** for a large word pool,
  - **Built-in list (fast)** for local words.
- Press **Shuffle** until random letters match the target.
- Optional: enable **Auto** for rapid attempts.

The game displays chance metrics (like `1 / 26^n`) and highlights how rare specific arrangements are.

---

## Visual direction

The current experience includes:

- cinematic welcome screen,
- deep-space styled background,
- glowing atom-style letter indicators,
- probability panels connected to the philosophy.

---

## Run locally

Open `index.html` directly, or use a local server (recommended):

```bash
python -m http.server 5173
```

Then open: `http://localhost:5173`

---

## Customize

- Update built-in words in `app.js` (`WORDS` object).
- Adjust probability text and story copy in `index.html` / `app.js`.
- Tune theme and visuals in `style.css`.

