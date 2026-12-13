# Bathroom remodel viewer

[Open the interactive bathroom viewer](https://mazwa.github.io/bathroom/)

The viewer includes the original room scan and current remodel, five tub options, three closet configurations, lighting controls, and Chrome / Burnished bronze hardware finishes. Start with Low rendering quality if navigation feels slow. The initial room scan download is about 48 MB and can take a moment.

## Run locally

Install Node.js 24 or newer, then run:

```sh
npm --prefix walkthrough ci
npm --prefix walkthrough start
```

Open http://localhost:8080/?view=remodel. See [viewer controls](walkthrough/README.md). Every opening starts with Closet Configuration 3, Tub 1, and Burnished bronze. Visitors can switch options during their visit; an explicit `closetConfig` URL parameter overrides the closet default. Navigation and rendering quality preferences remain saved in each visitor's browser.

## Files and history

- `walkthrough/`: current live viewer source.
- `obj/`: original scan, materials and textures.
- `walkthrough/versions/`: preserved source revisions and concept references. Reference PNGs in these folders are carried-forward concepts, not renders of every geometry revision.
- `concepts/`: earlier room concepts.
- Original photos, sample materials and closet plans are preserved at the project root.

The GitHub Pages workflow installs dependencies, checks the model, builds a portable static viewer with `node scripts/build-pages.mjs`, and publishes `_site/`. Only the runtime viewer and its assets are published to the website; the full project is available in this repository. Updates pushed to `main` republish the viewer.

## Validation

```sh
npm --prefix walkthrough run check
node scripts/build-pages.mjs
```

Room dimensions are scan estimates, and modeled fixtures are design concepts unless explicitly identified otherwise.
