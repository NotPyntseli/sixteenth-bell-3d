# The Sixteenth Bell 3D

A walkable 3D fantasy campaign for 1 to 4 players sharing one screen. The party follows one road through sixteen districts of a drowned medieval city. Every bell it rings is one chapter and one level, from level 1 to level 16.

Each hero has a class, a race (human, elf or half-orc), a body and a colouring, and looks that way in the world.

Fights are turn-based and use fifth-edition rules with a 3D twenty-sided die. Five recorded voices read the story: a narrator and four characters.

**Play it in your browser:** https://notpyntseli.github.io/sixteenth-bell-3d/

## Play it on your own computer

The game needs no build step, but the browser must load it from a web server:

    python3 -m http.server 8000

Then open http://localhost:8000. You need an internet connection, because three.js and the fonts load from the web.

## Controls

- **Computer:** walk with W A S D or the arrow keys, or click the road. Drag to look around.
- **Phone:** tap the road, or drag on the lower left to walk. Drag elsewhere to look around.
- **Walk there** takes the party to the next scene by itself.

Progress is saved in the browser.

## Files

| Path | What it holds |
| --- | --- |
| `index.html` | The page and its styles |
| `js/app.js` | The chapters, panels, voices and saves |
| `js/stage.js` | The 3D world, the camera and walking |
| `js/wards.js`, `js/houses.js`, `js/props.js` | The sixteen districts and their buildings |
| `js/figures.js` | The heroes, townspeople, creatures and guardians |
| `js/races.js`, `races/` | The people: bodies, clothes and movement |
| `js/skins.js`, `tex/` | Which roof, wall, wood, grass and paving each district uses |
| `js/story.js` | All the story text |
| `js/rules.js`, `js/srd.js` | The rules, fights and creature statistics |
| `js/cues.js`, `voices/` | The recorded lines |
| `kit/` | The building models and textures |

## Credits

- This work includes material taken from the System Reference Document 5.1 ("SRD 5.1") by Wizards of the Coast LLC, available at https://dnd.wizards.com/resources/systems-reference-document. The SRD 5.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.
- The buildings and street pieces are the Medieval Village MegaKit by [Quaternius](https://quaternius.com) (CC0).
- The roof, wall, wood, grass and paving pictures are the [Tiny Texture Pack](https://screamingbrainstudios.itch.io/tiny-texture-pack) by Screaming Brain Studios (CC0).
- The elf and orc models are [Characters - Fantasy Races](https://quaternius.itch.io/characters-fantasy-races) by Quaternius, converted for this game and used under the Quaternius Asset License. **The files in `races/` are part of the game only: do not take them out, reuse them or share them on their own.** Get the pack from its own page instead.
- The voices were generated with Kokoro.
- The 3D graphics use [three.js](https://threejs.org) (MIT).
