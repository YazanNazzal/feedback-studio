# Feedback Studio

A browser app that turns student and parent messages into ready-to-post Story images. It was built for Timaa Al Ghoul, a mathematics teacher, and works in Arabic and English.

**[Open the live app](https://timaalghoul.vercel.app/)**

![Feedback Studio editor with the message box on the left and a live Story preview on the right](docs/studio.png)

## Features

- 24 Story designs, from simple paper styles to marble, velvet and mathematics themes
- Chat-style messages with received and sent bubbles, times, and read marks
- Arabic, English and mixed text, each with the right direction
- Long conversations continue across numbered Stories, with no text cut off
- Optional portrait photo that fills the frame without stretching
- Live preview that matches the exported image exactly
- 1080 x 1920 PNG download, plus the phone's share menu where the browser supports it
- Three-step mobile editor: messages, design, preview and save

Messages and photos stay in the browser. There is no server, account or database.

![Six of the 24 Story designs](docs/templates.png)

## Built with

React 19, TypeScript, Vite, Tailwind CSS, and the Canvas API. Browser checks run with Playwright.

## Run it locally

```sh
git clone https://github.com/YazanNazzal/feedback-studio.git
cd feedback-studio
npm install
npm run dev
```

Open the address that Vite prints. If PowerShell blocks `npm`, use `npm.cmd`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the local server |
| `npm run build` | Check types and build for production |
| `npm test` | Run the export checks (needs Google Chrome and a running local server) |

More checks are described in [Testing notes](docs/TESTING.md).

## How it is organised

```text
src/main.tsx            Editor, message list and export buttons
src/renderer.ts         Templates, text layout and page splitting
src/premium.ts, art.ts  Artwork for the designs
src/portrait.ts         Portrait sizing and cropping
public/assets/          Backgrounds used by some designs
scripts/                Browser checks
```

To include a portrait by default, add it as `public/assets/teacher-portrait.jpg`.

## Author

Yazan Nazzal: [Portfolio](https://yazan-nazzal.vercel.app/) | [LinkedIn](https://www.linkedin.com/in/yazan-nazzal-dev/)
