# Respiro

**A short journey into fear.** An atmospheric platformer and puzzle game where anxiety is the core mechanic: the more agitated you get, the more the world closes in, and the only way to calm down is to stop and breathe.

**[Play now](https://debonijonathan.github.io/respiro/)** (best with headphones)

Created by Jonathan De Boni.

---

## The game

You guide a child through eight chapters, each dedicated to a form of fear or distress. Every chapter has its own mechanic that serves as a metaphor for it:

| | Chapter | Theme |
|---|---|---|
| I | Noise (Rumore) | sensory overload |
| II | Gazes (Sguardi) | judgement |
| III | Return (Ritorno) | procrastination and loops |
| IV | Deadline (Scadenza) | urgency |
| V | Echo (Eco) | rumination |
| VI | Cage (Gabbia) | avoidance |
| VII | Tide (Marea) | panic |
| VIII | Breath (Respiro) | acceptance |

A single tension meter, the thin bar at the top, drives everything. It rises when you are exposed to what unsettles you (noise, gazes, deadlines) and falls when you breathe, stand under a light, open a door or reach a checkpoint. If it hits the maximum, you collapse and restart from the last checkpoint.

The game saves checkpoints and completed chapters automatically. Chapters unlock one at a time.

## Controls

**Touch**

| Gesture | Action |
|---|---|
| Drag your finger on the left half | Move |
| Hold your finger still on the left half | Breathe |
| Tap the right half | Jump |
| Quick tap on the left half | Jump |

**Keyboard**

| Key | Action |
|---|---|
| `←` `→` or `A` `D` | Move |
| `Space`, `↑` or `W` | Jump |
| `S`, `↓`, `Shift` or `B` (hold) | Breathe |
| `E`, `Enter` or `F` | Use a lever |
| `Esc` or `P` | Pause and menu |
| `M` | Sound on/off |

To breathe you have to stand still on the ground. Breathing in a safe area is the fastest way to bring the tension down.

## Languages

Italian, English, French and German. The language is picked from your browser and can be changed from the menu.

## Technical details

- A single file, `index.html`, with no dependencies and no build step.
- Graphics: Canvas 2D, tile-based scenes with parallax, fog, film grain and a tension vignette.
- Audio: everything is generated in real time with Web Audio (drone, heartbeat, breathing, per-chapter ambience, menu music). No audio files.
- Fixed-timestep simulation at 120 Hz with a final partial step, independent of the screen refresh rate.
- Adaptive resolution: if the device struggles, the game first lowers the DPR and then turns off the full-screen effects.
- Saves to `localStorage` (key `respiro.save.v1`).
- Fonts: Cormorant Garamond and Inter from Google Fonts, falling back to Georgia and system fonts.
- Built for mobile (safe areas, `touch-action`, pauses when the page goes to the background) and for desktop.

## Running it locally

Just open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Adding `?debug` to the URL exposes `window.__r` (game state, input, save data, `start(index)` to jump to a chapter, `collapse()`), which is handy for testing.

## Code structure

Everything lives inside the `<script>` of `index.html`, organised in commented sections:

- **Save and languages**: `Store`, and the `TR` translation tables (the keys are the Italian phrases).
- **Audio**: the `Snd` object (procedural synthesis and music).
- **Levels**: the `Level` class with a small DSL for building tiles, plus the `registerChapter` / `registerMechanic` registry.
- **Mechanics**: `noise`, `eyes`, `loop`, `deadline`, `crumble`, `echo`, `fear`, `tide`, `lantern`, `critter`, `monster`.
- **Simulation**: `step`, `playerStep`, movement and collisions, doors, levers, plates, lifts.
- **Rendering**: parallax backgrounds, tiles, the character, effects, title and ending screens.
- **UI and input**: the chapter menu, touch and keyboard events, the main loop.

To add or change a chapter, register an object with `registerChapter({ id, name, sub, theme, build })` and, if needed, a new mechanic with `registerMechanic`.

## Note

The game deals with anxiety and panic in a metaphorical way and includes screen shake, flicker and pulsing effects. If you are sensitive to these, keep that in mind before playing.
