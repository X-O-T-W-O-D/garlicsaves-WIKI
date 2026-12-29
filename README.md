# Garlic Handbook

[Read the wiki](https://wiki.garlicsaves.com/) · [Suggest a correction](https://github.com/earthonion/garlicsaves-wiki/issues/new) · [Credits](CREDITS.md)

Community guides and troubleshooting for GarlicSaves and GarlicTransfer. Created by [@mvknd](https://x.com/mvknd) with help from @NBA7 and @yesch.

## Improve a guide

1. [Open the guide source](https://github.com/earthonion/garlicsaves-wiki/edit/main/content.js) and find the guide by title or ID, such as `queue`. GitHub will offer to fork the repository if needed.
2. Edit the relevant text. Keep the existing quotes and commas. Escape an apostrophe inside a single-quoted string with a backslash.
3. Choose **Commit changes**, then **Propose changes** and **Create pull request**. Link the affected page and explain how you verified the change. Use sample data and leave out private saves, keys, personal information and account IDs.

For a troubleshooting entry, copy an existing item in the guide's `probs` list. Use `q` for the question, `st` for a key from `STAGES`, `a` for the answer and `k` for phrases people might search. Guides support `**bold**`, backticks for code, `[[guide-id|link text]]` and `[text](https://example.com)`.

For a new guide, add an entry to `GUIDES`, copy an existing guide folder to the new ID and update the title and description in its `index.html`. Update the corresponding article in `handbook.html` when the full offline edition needs the same correction. The PDFs in `downloads/` are snapshots of the December 29, 2026 edition. Update their language list in the `download-guide` entry in `content.js`.

## Preview locally

Run `python3 -m http.server 8000 --bind 127.0.0.1` in the repository root and open [the local handbook](http://127.0.0.1:8000/). Open the edited guide directly and try a search for the new wording. You can also open `index.html` directly for an offline preview.

Run `node check.cjs` with Node.js 18 or newer. The same checks run on pull requests. Changes are reviewed before publication. Merging a pull request does not automatically deploy the public website.

## Files and attribution

- `content.js` contains guide text, search phrases and answers.
- `app.js` renders pages and navigation. `search.js` handles matching. `codes.js` contains the error code list.
- `handbook.css` styles the site. The `fonts/` directory includes the SIL Open Font Licenses.
- `handbook.html` is the standalone HTML edition. `handbook.pdf` preserves the original December 26 PDF link.
- The logo, error code list and colors come from [HTOS-web](https://github.com/earthonion/HTOS-web) under [GPL-3.0](LICENSE-HTOS-web.txt). See [credits](CREDITS.md) for the handbook authors and sources.
