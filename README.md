<div align="center">

<img src="favicon.svg" alt="Screenshot Maker logo" width="96" height="96" />

# 📱 Screenshot Maker

### Make app store screenshots that flow together.

**A free, drag and drop screenshot maker for the App Store, Google Play and social media.**
95 templates, flowing backgrounds, device frames and one-click export. No sign-up, and your screenshots stay on your device.

<br />

[![Use It Now](https://img.shields.io/badge/🚀_USE_IT_NOW-shots.wondermayank.in-573AFC?style=for-the-badge)](https://shots.wondermayank.in/)
[![Templates](https://img.shields.io/badge/95-TEMPLATES-2ea44f?style=for-the-badge)](https://shots.wondermayank.in/templates.html)
[![Private](https://img.shields.io/badge/PRIVATE-STAYS_ON_YOUR_DEVICE-0A84FF?style=for-the-badge)](#-privacy)

[![Start Making](https://img.shields.io/badge/🎨_START_MAKING-1f2937?style=for-the-badge)](https://shots.wondermayank.in/make.html)
[![Website](https://img.shields.io/badge/🌐_WONDERMAYANK.IN-1f2937?style=for-the-badge)](https://wondermayank.in/)
[![Contact](https://img.shields.io/badge/✉️_CONTACT-1f2937?style=for-the-badge)](https://wondermayank.in/contact)
[![GitHub](https://img.shields.io/badge/GITHUB-wondermayank-181717?style=for-the-badge&logo=github)](https://github.com/wondermayank)

<br />

[![Tech](https://skillicons.dev/icons?i=html,css,js,cloudflare)](#-host-it-yourself)

<br />

⭐ **If this helps you, please star the repo!** ⭐

</div>

---

## 🧭 How it works

| Step | What you do |
| :-: | --- |
| 1️⃣ **Pick a start** | Template, blank canvas, or **Best**, which matches your app |
| 2️⃣ **Drop screenshots** | Drag your app screens in. They fill the slides in order. |
| 3️⃣ **Drag and edit** | Change headlines, colours, frames and background. Drag anything. |
| 4️⃣ **Export** | Download PNG or JPG for each slide, or the whole set as a ZIP |

### 🚪 Three ways to start

| Option | What you get |
| --- | --- |
| 🧩 **Template** | Start from one of 95 ready designs. Backgrounds flow from one slide into the next. Swap anything later. |
| 🖌️ **Make** | Start from a blank canvas and drag devices, headlines, badges and shapes onto your slides |
| ✨ **Best** | Upload your screenshots. It picks the best matching template, sets the colours and writes starter headlines. |

## ✨ Features

| | Feature | Details |
| :-: | --- | --- |
| 🎨 | **95 templates in 22 app types** | Flow, Gradient, Light, Dark, Minimal and Bold styles. Switch any time and keep your text. |
| 🌊 | **Flowing backgrounds** | One panorama runs behind all slides, so rings, waves and aurora cross from one screenshot into the next |
| 🖱️ | **Drag and drop** | Move, resize and rotate with touch or mouse |
| 📲 | **76 device models** | iPhone, Android and iPad frames, a 3D tilted phone, laptop and browser frames, app icon and Store preview |
| 🖼️ | **Your screenshots** | Drop all screenshots at once. They fill the slides in order and every template keeps them. |
| 📤 | **Export every size** | One-click **Magic resize** makes every store size in a single ZIP |
| 🌍 | **Hindi and 14 more languages** | Starter headlines in 15 languages, and export several languages in one ZIP |
| 🔤 | **Fonts** | Hindi, Marathi, Bengali, Tamil, Telugu, Gujarati, Arabic, Japanese and Korean, plus gradient headlines and highlight a word |
| 🎬 | **GIF and video** | Story pan, Pop in or Float, saved as a GIF or an MP4/WebM video |
| 🏷️ | **Brand kit** | Colours, font and logo saved in your browser and inside project files, applied in one tap |
| 😀 | **Stickers and graphics** | Searchable stickers, elements and backgrounds, with brand colour on stickers |
| 🧱 | **Layers and alignment** | Reorder, hide and lock layers, plus smart guides, grid and snap to grid |
| 💾 | **Saved in your browser** | Your work comes back after a refresh. Save an `.smproj` file to move between devices. |

### 📐 Export sizes

| Store | Sizes |
| --- | --- |
| 🍎 **App Store** | iPhone 6.9", 6.7", 6.5" and iPad 13" |
| 🤖 **Google Play** | Phone sizes, 7" and 10" tablet and feature graphic |
| 📣 **Social** | Instagram, Story, Product Hunt, X, LinkedIn and YouTube |

## 🔒 Privacy

- 🧠 It runs **in your browser**, and your screenshots are **never uploaded**
- 🚫 No account and no sign-up
- 💾 Your project is saved only in your own browser (IndexedDB)

## 🖥️ Run it locally

No build step and no server. It is pure HTML, CSS and JavaScript.

```bash
git clone https://github.com/wondermayank/shorts.git
cd shorts
python3 -m http.server
```

Then open `http://localhost:8000`.

## 🚀 Host it yourself

Upload the whole folder to **GitHub Pages**, **Cloudflare Pages**, Netlify or Vercel. Framework preset: **None**. Build command: *(empty)*. The `CNAME` file holds the custom domain, so change it to your own.

> 🔗 For link previews to work, open `build_pages.py`, set `SITE = 'https://your-address/'` (with a trailing slash) and run `python3 build_pages.py`. Or edit the `og:image` and `twitter:image` lines in each page by hand.

## 🗂️ Files

| File | What it is |
| --- | --- |
| `index.html` | Landing page with the 3 create options (Template, Make, Best) |
| `templates.html` | Templates with live previews, filter and search |
| `make.html` | The editor (drag and drop, flowing backgrounds, export PNG/JPG and ZIP) |
| `assets/ui.css` | The clay UI kit (header, footer, buttons, cards) |
| `assets/engine.js` | Backgrounds, device frames, templates and the ZIP writer |
| `assets/editor.js` | Editor logic |
| `assets/templates2.js`, `assets/templates3.js` | More templates and app groups |
| `assets/frames/frames.json` | Your own PNG device frames (optional) |
| `assets/backgrounds/backgrounds.json` | Your own background images (optional) |
| `assets/graphics/graphics.json`, `assets/search.json` | Your own graphics and the search index |
| `assets/licenses/` | License texts for third-party assets |
| `404.html`, `CNAME`, `manifest.webmanifest`, `robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt`, `humans.txt` | Hosting and SEO files |
| `LICENSE-MIT`, `LICENSE-APACHE`, `NOTICE` | License files for the code |

## 🧩 Add your own files

<details>
<summary><b>📲 Add your own device frames</b></summary>

1. Put a transparent PNG frame in `assets/frames/` (screen area transparent).
2. List it in `assets/frames/frames.json`. The `screen` values are fractions (0 to 1) of the PNG size:

```json
[
  {"id": "pixel9", "name": "Pixel 9", "src": "pixel9.png",
   "screen": {"x": 0.045, "y": 0.02, "w": 0.91, "h": 0.96, "r": 0.06}}
]
```

It then appears in the editor under Photos > Frame and in the device Frame list.

</details>

<details>
<summary><b>🌄 Add your own backgrounds</b></summary>

Put images in `assets/backgrounds/` and list them:

```json
[ {"id": "purple-wave", "name": "Purple wave", "src": "purple-wave.jpg"} ]
```

They show in Background > Your backgrounds and stretch across all slides as one panorama.

</details>

<details>
<summary><b>➕ More templates, graphics and translation</b></summary>

- **Templates:** add your own in `assets/templates2.js`. Each row is `[id, name, style, layout, bgA, bgB, palette, frame colour, font, group]`. Group headlines live in `SM.COPYSETS`.
- **Graphics and search:** put files in `assets/frames`, `assets/backgrounds` or `assets/graphics` and list them in the matching JSON file. Stickers, elements and picture backgrounds are indexed in `assets/search.json`.
- **Auto translate (optional):** set `window.SM_TRANSLATE_URL` in `assets/config.js` (POST `{lang, texts[]}` returns `{texts[]}`). Please have a native speaker check the built-in translations before you publish.

</details>

## 🙏 Third-party credits

All third-party assets bundled in `assets/` were checked for permissive commercial use:

| Source | Author | License | What it is |
| --- | --- | --- | --- |
| **microsoft/fluentui-emoji** | Microsoft Corporation | MIT | 119 3D colourful stickers |
| **tabler/tabler-icons** | Paweł Kuna | MIT | 58 outline vector elements |
| **lukaszadam.com/illustrations** | Lukasz Adam | CC0 1.0 | 6 vector illustrations |
| **kevingrajeda/meshgradient** | Kevin Grajeda | MIT | 40 mesh gradient backgrounds |
| **okaybabe-gradients.pages.dev** | Okay Babe, LLC | MIT | 7 gradient panorama backgrounds |
| **zaid-commits/bglib** | Zaid (Zed) | MIT | 3 radial gradient backgrounds |
| **bunlongheng/frames** | Bunlong Heng | MIT | iPhone 17 Pro and iPad Pro frames |
| **gabimoncha/device-frames-media** | Jonny Jackson / gabimoncha | "Open source library" (no LICENSE file) | Pixel 9 Pro and Galaxy S21 frames |
| **realvjy/3dicons** | Vijay Verma | CC0 1.0 | 11 3D stickers and shapes |
| **react-device-bezels** | | MIT | Device specs (see `assets/LICENSE-device-frames.txt`) |
| **Meshy** | | see `assets/LICENSE-meshy.txt` | Gradient backgrounds and 3D shapes |

License texts live in `assets/licenses/`. Keep them if you reuse these assets.

## 📜 License and credit

The **code** is dual-licensed. You can use it under either of:

- [MIT License](LICENSE-MIT)
- [Apache License 2.0](LICENSE-APACHE)

at your option. Both let you use, modify and share the code, but you **must keep the copyright notice and license** in every copy. If you pick Apache-2.0, you must also keep the [NOTICE](NOTICE) file.

The third-party assets above keep **their own licenses**, which are not changed by the licenses for the code.

If you use or fork this project, please give credit:

> Based on [Screenshot Maker](https://github.com/wondermayank/shorts) by [Wondermayank](https://wondermayank.in/)

## 📬 Contact

[![Website](https://img.shields.io/badge/WEBSITE-wondermayank.in-573AFC?style=for-the-badge)](https://wondermayank.in/)
[![Contact](https://img.shields.io/badge/CONTACT-wondermayank.in/contact-1f2937?style=for-the-badge)](https://wondermayank.in/contact)
[![Instagram](https://img.shields.io/badge/INSTAGRAM-wondermayank-E4405F?style=for-the-badge&logo=instagram&logoColor=white)](https://www.instagram.com/wondermayank)
[![YouTube](https://img.shields.io/badge/YOUTUBE-@wondermayank-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://www.youtube.com/@wondermayank)
[![Telegram](https://img.shields.io/badge/TELEGRAM-wondermayank-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/wondermayank)

<div align="center">

Made with ❤️ in India by **[Wondermayank](https://wondermayank.in/)**

</div>
