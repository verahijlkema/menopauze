# Is this normal? · prototype presentation

Interactive presentation of the symptom diary prototype from the graduation project
"Is this normal?" (TU Delft Industrial Design Engineering × ksyos).

One phone, three entry methods: **Select**, **Type** and **Speak**. Switch with the
buttons above the phone, the keys `1` `2` `3`, or `←` `→` (works with most presentation clickers).
Each method keeps its own state, so you can log the same day three ways and compare.

- `index.html`: the presentation page
- `app/`: the prototype, running on a small standalone renderer (`runtime.js`)
- `src/`: the prototype source files (`V1.dc.html`, `V2.dc.html`, `AI.dc.html`)
- `tools/build.py`: rebuilds `app/v1.js`, `v2.js`, `v3.js` after you change a file in `src/`

Links straight to a method: `…/#select`, `…/#type`, `…/#speak`.

Speech and AI are simulated. No data leaves the browser and nothing is stored.

## Online

This folder lives inside the `menopauze` repository, which is already published with GitHub Pages.
It is available at https://verahijlkema.github.io/menopauze/prototype/

To update it: upload the changed files into the `prototype` folder of the repository.

## Try it on your own computer

Run `python3 -m http.server` in this folder and open http://localhost:8000.
