# Hoe was je dag? Prototype dagboek

Interactief prototype van het dagboek uit het afstudeerproject "Is this normal?"
(TU Delft, Industrieel Ontwerpen, samen met ksyos).

Online: https://verahijlkema.github.io/menopauze/prototype/

Drie manieren om je dag in te vullen: Vertellen, Typen en Aantikken.
Wisselen met de knoppen boven de telefoon, de toetsen 1, 2 en 3, of de pijltjes.
Direct naar een manier: `#vertellen`, `#typen`, `#aantikken`. Engelse tekst: knop EN, of `?lang=en`.

- `index.html`: de pagina
- `app/`: het prototype zelf, met een kleine eigen renderer (`runtime.js`)
- `src/`: de bronbestanden van het prototype (`V1.dc.html`, `V2.dc.html`, `AI.dc.html`)
- `tools/build.py`: maakt `app/v1.js`, `v2.js` en `v3.js` opnieuw na een wijziging in `src/`

Het logo komt uit `../img/ksyos-logo.png` van de toolbox.
Spraak en AI zijn nagebootst. Er worden geen gegevens opgeslagen of verstuurd.
