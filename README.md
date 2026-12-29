# CORPUS

A free 3D anatomy atlas for the browser. In the hardest level of its quiz there are no
arrows or labels: the student reads a name and has to find that structure on the body.

Try it: https://atelierhq.com.mx/corpus/

Many schools can't afford dissection tables or commercial 3D atlases, so I built one that
students can open on the phone they already own. It needs no account and works in Spanish,
English, French and German.

## What to look at

| Part | File |
|---|---|
| Quiz rules: levels, similar wrong options, what can be asked | `src/data/examen.js` |
| Spaced review, confidence and results | `src/store.js` |
| Quiz screen | `src/components/QuizPanel.jsx` |
| Body rendering and selection | `src/components/CuerpoGLTF.jsx` |
| Study cards | `src/data/fichas*.js` |
| Tests | `tests/` |

Before checking an answer, the quiz asks how sure the student is. Mistakes they were
sure about are listed first in the results and come back more often. Progress stays in
the browser; there is no server.

## Run it

You need Node.js 20 or later.

```
npm install
npm run models
npm run dev
```

`npm run models` downloads the 3D models (about 30 MB) from the live site. They are not in
the repository because of their size. `npm test` runs the tests.

## Limits

- I have not measured whether CORPUS improves learning.
- An anatomy teacher still has to review the study cards.
- The body model has no sciatic nerve, and it has the nerves of the arm and leg only on
  the right side.

## Credits

The body comes from Z-Anatomy (CC BY-SA 4.0), which derives from BodyParts3D. The other
models and their licenses are in [ATTRIBUTION.md](ATTRIBUTION.md).

I used AI coding assistants for much of the code, and AI also helped draft and translate
the study cards.

The code is published for review. See [LICENSE](LICENSE) before reusing any of it.
