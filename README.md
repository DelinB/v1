# Elio Marchetti · a living portfolio

Elio is a made-up designer in Paris, and this is his portfolio. It opens on an eclipse with his name in grains of pigment and four of his tools floating around it. Then one gold dot leads you down the page: into his desk, through a portrait you can brush with your pointer, a gallery of five projects, a wind section driven by the live wind over Paris, his studio and his contact page. I built it with GPT-6.3 Astra in Codex in one day, then polished it in an evening with seven rounds of notes.

![Elio Marchetti, the hero: his name over an eclipse, with a brush, a pen, a palette and a paint tube around it](preview.jpg)

**Live page:** https://sam1983aing.github.io/elio-living-portfolio/

## The cheat sheet

Every technique from the video, in the order it shows them, is in [`sheet/`](sheet/index.html) ([read it online](https://sam1983aing.github.io/elio-living-portfolio/sheet/)). It starts with my starter prompt, then 25 techniques, each with a plain definition, a clip from this page and a prompt you can copy. Most of them have a small demo you can play with. It also lists the 18 skills from Meng To's skills library that the polish used, and the 8 artwork recipes.

## Run it locally

It's plain HTML, CSS and JavaScript with no build step. Serve the folder and open it:

```bash
cd elio-living-portfolio
python3 -m http.server 8000
```

Then open http://localhost:8000/ for the page, or http://localhost:8000/sheet/ for the cheat sheet. Opening `index.html` straight from the disk won't work, because the browser blocks the textures the WebGL parts load.

## What's in the folder

| Path | What it holds |
|---|---|
| `index.html` | The page, its main styles, the smoke and the main loop |
| `hero.js`, `hero.css` | The eclipse and the light behind Elio, rendered behind the smoke |
| `prints.js` | The four tools in the light of the eclipse, every point with a home on its tool |
| `drips.js` | The wet ink on the headline that runs when you scroll |
| `portrait.js`, `portrait.css` | The portrait you can brush, and the move through his eye |
| `studies.js` | Five models for the same cloud of grains, each grain with an address in all five |
| `world.js` | The gallery of five projects in 3D space |
| `frames.js`, `still.js`, `postcards.js` | The project prints, the studio stills and the postcards split into layers |
| `editions.js` | The reliefs, lit by the focus dial |
| `pigment.js` | The work chapter, each client's site assembled from grains of its own pigment |
| `studio.js`, `studio.css` | The wind section, the About chapters and the rest of the studio |
| `story.js`, `story.css` | The timeline behind the chapter meter at the bottom |
| `demonstrations.js`, `portfolio.js`, `portfolio.css` | The project studies that open from the gallery |
| `dust.js` | The pigment as GPU dust, from an earlier round, kept for reference |
| `media/` | Elio's portraits, the project prints, the vase and its layers, the city plates |
| `sheet/` | The cheat sheet, its clips and its demos |

The page reads the live wind over Paris from [Open-Meteo](https://open-meteo.com/) (no key needed). Without a connection it falls back to a sample wind.

## Credits and licences

- **The code** is MIT licensed (see [LICENSE](LICENSE)). Use it, change it, build your own page on it.
- **The pictures** in `media/` and `sheet/` are mine. Elio's two portraits were made with the image generator built into Codex, and the vase, the other project prints, the sailboat and the rooftops with Nano Banana 3 on Higgsfield. They're here so the page runs and so you can see how it's put together. Please don't reuse them in your own projects or post them as your own. Make your own with the prompts in the cheat sheet, that's what it's for.
- **Skills:** the polish used skills from [Meng To's skills library](https://github.com/MengTo/Skills). The cheat sheet links each one at the version I used.
- **Fonts:** loaded from Google Fonts and Fontshare under their own licences.
- **Library:** Three.js 0.160.1, loaded from cdnjs under its own licence.
