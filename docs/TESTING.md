# Testing notes

Run the project locally first (`npm run dev`), then run the checks from another terminal. The scripts use the installed Google Chrome through Playwright and write their output to the ignored `test-results` folder. Set `TEST_URL` to check a different address.

| Command | What it checks |
| --- | --- |
| `npm test` | Arabic and English PNG downloads, exact match between the preview and the exported image, all templates, multi-page downloads, portrait sizing, and mobile layout |
| `node scripts/test-messages.mjs` | Conversation layout, text preservation, adding and deleting messages, and mobile bounds |
| `node scripts/test-share.mjs` | Shared image equality, page changes, cancelling, and the fallback, using a mocked share API |
| `node scripts/test-alignment.mjs` | Left alignment of Arabic, English, mixed text, punctuation, and emoji, measured in pixels |

## Known limits

- The real iPhone share sheet needs a check on a device. The automated test mocks it.
- Text is positioned from measured widths instead of Canvas centre alignment, because WebKit documented a centring issue with complex text in its [Safari Technology Preview 246 release notes](https://webkit.org/blog/18128/release-notes-for-safari-technology-preview-246/).
- Some browsers ask for permission before downloading several files.
