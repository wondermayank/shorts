# Screenshot Maker by wondermayank

Free drag and drop app store screenshot maker. Pure HTML, CSS and JavaScript. No build step, no server.
Open `index.html`, or host the folder on GitHub Pages / Cloudflare Pages.

## Files
- `index.html` landing page with the 3 create options (Template, Make, Best)
- `templates.html` 26 templates with live previews, filter and search
- `make.html` the editor (drag and drop, flowing backgrounds, export PNG/JPG, ZIP)
- `assets/ui.css` your clay UI kit (header, footer, buttons, cards, light blue and dark purple)
- `assets/engine.js` backgrounds, device frames, templates, ZIP writer
- `assets/editor.js` editor logic
- `assets/frames/frames.json` your own PNG device frames (optional)
- `assets/backgrounds/backgrounds.json` your own background images (optional)

## Add your own device frames
1. Put a transparent PNG frame in `assets/frames/` (screen area transparent).
2. List it in `assets/frames/frames.json`. `screen` values are fractions (0 to 1) of the PNG size:
```json
[
  {"id": "pixel9", "name": "Pixel 9", "src": "pixel9.png",
   "screen": {"x": 0.045, "y": 0.02, "w": 0.91, "h": 0.96, "r": 0.06}}
]
```
It then appears in the editor under Photos > Frame and in the device Frame list.

## Add your own backgrounds
Put images in `assets/backgrounds/` and list them:
```json
[ {"id": "purple-wave", "name": "Purple wave", "src": "purple-wave.jpg"} ]
```
They show in Background > Your backgrounds and stretch across all slides as one panorama.

## Free GitHub resources worth downloading
- LINAICAI/appscreen (MIT) open source screenshot generator, 3D device mockups
- syntaxfear/appshots - React editor, 6 device mockups (iPhone, iPad, Galaxy)
- ash-negee/device-frames (react-device-bezels) - CSS device frames: iPhone 16, Pixel 9, Galaxy, iPad
- deveix/mockgen (MIT) - Next.js screenshot generator with templates
- vahids/frame_mockup_device - PNG and PSD device frames
- buUuk/App-Marketing-Screenshots - Sketch templates for App Store and Play Store
- magicpro97/screenforge - CLI: frames and icons
- Dev101911/AppPreviewGenerator - CLI with store size rules
- anup-a/meshy - mesh gradient generator
- bradtraversy/design-resources-for-developers - big list of pattern and gradient sources (Hero Patterns, Transparent Textures)
Check each repo's licence before shipping its files.


## What is new in this version

- **Phone controls**: Add slide, Duplicate and Delete sit in their own row under the slide numbers.
- **Saving**: your work, including uploaded screenshots, is kept in the browser (IndexedDB) and comes back after a refresh. Use *Save project* / *Open project* for a `.smproj` file you can move between devices.
- **Type on the slide**: double-click (or double-tap) a headline, sub line or badge.
- **Per-slide background**: Background tab > *Slide N only* gives one slide its own pattern, colour, gradient or picture.
- **Magic resize**: one click makes 6.9", 6.7", 6.5", iPad and Google Play sizes in a single ZIP.
- **Translate**: 15 languages with starter headlines. Edit any line. Export several languages in one ZIP.
  Optional auto translate: set `window.SM_TRANSLATE_URL` in `assets/config.js` (POST `{lang, texts[]}` returns `{texts[]}`).
  Please have a native speaker check the built-in translations before you publish.
- **Devices**: 76 phone and tablet models, 3D tilted phone, laptop and browser frames, app icon, Store preview.
- **Text**: highlight a word, gradient headlines, shadow, Hindi, Marathi, Bengali, Tamil, Telugu, Gujarati, Arabic, Japanese and Korean fonts.
- **Layers**: reorder, hide and lock. **Alignment**: align, equal spacing, smart guides, visible grid and snap to grid.

### Your own files
Put files in `assets/frames`, `assets/backgrounds`, `assets/graphics` and list them in the matching `frames.json`, `backgrounds.json`, `graphics.json`.

### Credits and licences
Device specs ported from react-device-bezels (MIT, see `assets/LICENSE-device-frames.txt`). Gradient backgrounds and 3D shapes from Meshy (see `assets/LICENSE-meshy.txt`).

## Third-Party Credits & Free Resources

All third-party assets bundled in `assets/` have been audited for permissive commercial use:

| Repository / Source | Author | Licence | Count Used | Description & Formats | Licence File |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **microsoft/fluentui-emoji** | Microsoft Corporation | MIT | 119 | 3D colourful stickers (WebP transparent, max 512px, < 60 KB) | `assets/licenses/fluentui-emoji.txt` |
| **tabler/tabler-icons** | Paweł Kuna | MIT | 58 | Clean outline vector SVG elements (arrows, badges, checks, hearts, shapes, chat bubbles) | `assets/licenses/tabler-icons.txt` |
| **lukaszadam.com/illustrations** | Lukasz Adam | CC0 1.0 Universal | 6 | Clean vector SVG illustrations and spot graphics (robot, target, espresso, monitor, etc.) | `assets/licenses/lukaszadam.txt` |
| **kevingrajeda/meshgradient** | Kevin Grajeda | MIT | 40 | 6 mesh gradient presets + 34 generated 1600px gradient & textured backgrounds (< 150 KB) | `assets/licenses/meshgradient.txt` |
| **okaybabe-gradients.pages.dev** | Okay Babe, LLC | MIT | 7 | High-resolution OKLCH gradient panorama backgrounds (Aurora, Ember, Solaris, etc.) | `assets/licenses/okaybabe-gradients.txt` |
| **zaid-commits/bglib** | Zaid (Zed) | MIT | 3 | Midnight Oasis, Sunset Glow, and Blue Arch radial gradient backgrounds | `assets/licenses/bglib.txt` |
| **bunlongheng/frames** | Bunlong Heng | MIT | 2 | iPhone 17 Pro, iPad Pro transparent device frames (from prior round) | `assets/licenses/frames.txt` |
| **gabimoncha/device-frames-media** | Jonny Jackson / gabimoncha | Open Source Library | 2 | Pixel 9 Pro, Galaxy S21 transparent device frames (from prior round) | `assets/licenses/device-frames-media.txt` |
| **realvjy/3dicons** | Vijay Verma (realvjy) | CC0 1.0 Universal | 11 | 3D stickers & shapes (Heart, Bubble, Hand, Search, Gear, Tool, Star, etc. from prior round) | `assets/licenses/3dicons.txt` |

### Repositories Audited & Skipped
- **makccr/wallpapers**: No open-source or commercial licence file found; contains unverified third-party wallpapers. Skipped per Step 2 instructions.
- **markcc06/ai-wallpapers-4k**: No open-source licence file; repository contains no actual image files. Skipped per Step 2 instructions.
- **village-one/stickers**: Licensed under CC BY-NC-SA 4.0 (NonCommercial restriction makes it unsuitable for commercial use). Skipped per Step 2 instructions.
- **bsodium/svg-gradients**: Licensed under GNU GPL-2.0 (viral copyleft, unsuitable for permissive commercial reuse). Skipped per Step 2 instructions.
- **hfg-gmuend/openmoji**: Licensed under CC BY-SA 4.0 (copyleft share-alike). Excluded in favor of the MIT-licensed Microsoft FluentUI 3D emoji and Tabler icons.
- **c0bra/deviceframe**: Tool licensed under GPLv3; frames hosted externally without permissive embedded license.
- **anup-a/svg.shapes**: No open-source LICENSE file; shapes attributed to Freepik (Macrovector) with restricted terms.
- **jamesjingyi/mockup-device-frames**: No open-source LICENSE file; README notes an informal personal collection with unverified rights.
- **cc0-icons/cc0-icons**: CC0 1.0 license provided, but repository contains no image files.
- **krystofwoldrich/react-mockframe**: MIT licensed, but contains pure React/CSS components rather than transparent PNG/SVG mockup frames.



## Version 3 additions

- **Hero and share image**: `assets/img/hero.webp`, `hero-sm.webp` and `og-image.png` (1200 x 630). For link previews to work, open `build_pages.py`, set `SITE = 'https://your-address/'` (trailing slash) and run `python3 build_pages.py`. Or edit the `og:image` and `twitter:image` lines in each page by hand.
- **65 templates in 12 app groups** (Finance, Fitness, Education, Games, Food, Travel, Shopping, Social, Music, Health, Productivity, Kids). Add your own in `assets/templates2.js`. Each row is `[id, name, style, layout, bgA, bgB, palette, frame colour, font, group]`. Group headlines live in `SM.COPYSETS`.
- **16 sizes**: App Store, Google Play (including 7" and 10" tablet and feature graphic) and social (Instagram, Story, Product Hunt, X, LinkedIn, YouTube). Wide and square sizes get their own layouts automatically.
- **Brand kit**: colours, font and logo saved in the browser and inside project files.
- **Colour swatches** everywhere a colour is picked, with a rainbow circle for any colour.
- **Step guide and intro tour** (`assets/ux.js`). The tour shows once. The Tour button replays it. To reset: clear `sm_tour_done` from the browser's local storage.
- Licence note: `device-frames-media` has no LICENSE file, only a README line saying the frames are free and open source. Ask the author to add a licence if you can.

## Search and filters

Stickers, elements and picture backgrounds are indexed in `assets/search.json`. In the editor, the Elements and Background tabs have a search box, group chips, a type switch (stickers / elements) and colour dots. Add new files to the folders, list them in `search.json`, and they appear in search automatically.

## Motion, GIF and video

Open **GIF and video** in the make page. Styles: Story pan (all slides glide one after another), Pop in (items appear one by one) and Float. Save as GIF (built in, no library) or record MP4/WebM with the browser recorder.

## Brand colour on stickers

Select a sticker and tap Brand 1, 2 or 3, or "Match my brand" to colour every sticker. Stickers keep their shading; flat elements become one solid colour. "Save and apply" in the Brand kit also colours stickers.

## Template groups

22 groups, 95 templates. Added: Business, Photo and Video, Weather, Utilities, Events, Real Estate, Auto, Beauty, Language, Pets (`assets/templates3.js`).
