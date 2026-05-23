# Impeccable Live Builder Demo

A small static demo for writing a prompt, choosing one or three model-backed design directions, and watching website variants build live.

## Run locally

```sh
python3 -m http.server 4173
```

Open `http://localhost:4173`.

## Files

- `index.html` - app markup
- `styles.css` - responsive layout and visual system
- `app.js` - prompt parsing, build progress, and variant selection
