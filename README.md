# Timaa Al Ghoul · Feedback Studio

A browser-only feedback image generator for Timaa Al Ghoul, Mathematics Teacher. React, TypeScript, Vite, and Tailwind CSS. No backend, accounts, or database.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. On Windows with restricted PowerShell execution policies, use `npm.cmd` instead of `npm`.

## Use

Paste Arabic or English feedback, select one of twenty-three designs, and download a 1080 × 1920 PNG. All eleven earlier designs are retained. Seven additional luxury designs offer natural marble and gold, burgundy velvet, warm champagne, sapphire art deco, a private gallery composition, a mathematics design with golden equations and geometric details, and Mathematics Privé with photorealistic brass instruments. Five further designs keep all decorative artwork on the left and the uploaded portrait on the right. Portraits fill their frames proportionally; edges are cropped when needed, with no stretching, recoloring, or retouching. Long feedback is split into numbered Stories with no omitted text. The preview displays the exact canvas used for PNG export. Fonts ship locally with the application; feedback and selected photographs stay in the browser. Some browsers require permission to download multiple files.

Add the original photograph at `public/assets/teacher-portrait.jpg` to include it automatically. The interface also accepts a local portrait. Photos fill the entire frame using proportional cover sizing. Larger or smaller images are scaled to fit, with centered edge cropping when aspect ratios differ. Source photographs remain unchanged.

## Verification

Feedback appears as dark incoming WhatsApp-style bubbles with white text, a lower-left tail, 12-hour timestamp (AM/PM), and heart reaction. Use **إضافة رسالة / Add message** to enter separate messages; each has its own bubble. Bubbles start on the left and size to their text. Short messages share a Story; longer conversations continue across numbered Stories with all text preserved. The editor supports adding and deleting individual messages on mobile and desktop. Run `node scripts/test-messages.mjs` to check conversation layout, text preservation, add/delete controls, mobile bounds, and PNG equality. Set `TEST_URL` to override the local preview address for this check or the export suite.

```sh
npm run build
npm run dev
npm test
```

Tests use installed Google Chrome through Playwright. The browser checks validate Arabic and English PNG downloads, exact canvas/export equality, all twenty-three templates, multi-page preservation and downloads, portrait rendering, full-frame sizing for large and small images, unobscured left artwork, and mobile layout. Test artifacts are written to the ignored `test-results` directory.

On browsers that support PNG file sharing, **Save / share image** opens the device share sheet with the current Story. On iPhone, choose **Save Image** to save to Photos. Multi-page feedback can be saved one Story at a time using the preview arrows; Download PNG still exports every page. Sharing needs HTTPS (or localhost) and browser support; unsupported browsers keep the normal download button. Images are prepared before the tap to preserve user activation. Run `node scripts/test-share.mjs` to verify shared PNG equality, activation, page changes, cancellation, and fallback with a mocked share API in Chrome. The actual iPhone share sheet requires device testing.

Run `node scripts/test-alignment.mjs` for pixel-based left-anchoring checks using Arabic, English, mixed text, punctuation, and emoji. Feedback uses measured widths and left anchors to avoid reliance on Canvas center alignment. WebKit documented a center-alignment issue with complex-shaped text in its [Safari Technology Preview 246 release notes](https://webkit.org/blog/18128/release-notes-for-safari-technology-preview-246/). The application requires no Windows components. This check uses installed Chrome; direct testing on an iPhone remains separate.





The mobile editor uses three tabs: **الرسائل** for incoming messages and green outgoing replies, **التصميم** for templates and portrait uploads, and **المعاينة والحفظ** for the Story and export buttons. Use **إضافة ردّي** or a message’s sender control for a right-aligned green bubble with two blue read checks. **Sweet Messages** is the twenty-fourth template, with a cream/pink stationery illustration, Arabic headline, and a taller conversation area. Its locally drawn SVG artwork follows the supplied reference composition; it is not a photographic duplicate. The built-in image-generation attempt was unavailable because the account usage limit was reached. The asset is `public/assets/sweet-messages-background.svg`.
