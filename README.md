# P5R pocket guide

An unofficial mobile companion guide for Persona 5 Royal. Set the in-game date and the Today page shows what matters that day.

## What's in it

- **Today**: weather, the class answer, who is free, days left in the Palace, and the next 30 days.
- **School**: class and exam answers, crosswords, and a tracker for the five social stats.
- **Confidants**: unlock steps, the best replies by rank, perks, gifts, a weekly schedule, and a page for the Royal route.
- **Fusion**: picks for each Palace, a two-persona calculator with Treasure Demons, recipes, and all 232 personas.
- **Palaces**: dates, boss notes, Will Seeds and Shadow weaknesses.
- **Mementos**: every request as a checklist.

Names, Palaces, bosses and requests stay hidden until their date. **Show spoilers** and **Include DLC personas** are at the bottom of Today.

## Put it on your phone

1. Open the site in Safari (iPhone) or Chrome (Android).
2. iPhone: tap Share, then Add to Home Screen. Android: open the menu, then Install app.
3. Open it from the new icon while online. After that it works offline.

Your date, ranks, checked items and pictures stay on your device. Back up or restore them at the bottom of Today. On iPhone, add the guide to your Home Screen before you enter anything, because Safari's copy doesn't carry over to the icon.

## Change the guide

It is plain HTML, CSS and JavaScript with no build step. After changing any file, also change `VERSION` in `sw.js`, or phones will keep showing the old copy. If you add, move or rename a file, update the `FILES` list in `sw.js` too.

- `index.html`: layout and styles
- `js/`: `app.js` pages, `art.js` drawings and lettering, `fusion.js` fusion rules, `pics.js` your pictures, `install.js` offline support
- `data/`: `data.js` personas, skills and Shadows, `people.js` confidants, gifts and stats, `story.js` school, calendar, Palaces, requests and persona picks
- `icons/`: Home Screen icons
- `licenses/`: license for the third-party data

Keep `index.html`, `sw.js` and `manifest.webmanifest` in the top folder. Please don't commit official game art, because the repository may be public.

## Credits

Persona and Shadow data: [megaten-fusion-tool](https://github.com/aqiu384/megaten-fusion-tool), public domain. Skill descriptions and Treasure Demon steps: [persona5_calculator](https://github.com/chinhodado/persona5_calculator), Apache License 2.0, reformatted for this guide. A copy of that license is in `licenses/persona5_calculator.txt`. Other sources are listed at the bottom of Today.

This is a fan project. It is not affiliated with or endorsed by Atlus or Sega, who own Persona 5 Royal. The icon and drawings are original.
