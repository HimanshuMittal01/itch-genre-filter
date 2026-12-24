# Genre Filter for itch.io

A Chrome extension that hides games on itch.io by genre or tag. itch.io lets you
browse *for* tags, but not *exclude* them. This adds the missing half: list the
genres and tags you never want to see, and matching games disappear from browse
and search pages.

Not affiliated with or endorsed by itch.io.

![itch.io browse page with the extension on: a small badge in the corner shows that 25 games are hidden](assets/screenshot-hidden.png)

## Features

- Exclude as many genres and tags as you like
- Games whose main genre is blocked are hidden instantly
- Other tags are checked in the background; each game's tags are remembered, so
  it is only looked up once
- Works with infinite scroll
- A small status badge shows how many games are being checked and how many are
  hidden. Click it to reveal what was filtered
- No account, no tracking, no data leaves your browser

## Install

**From the Chrome Web Store:** [Genre Filter for itch.io](https://chromewebstore.google.com/detail/genre-filter-for-itchio/ondfenpfpihdbcekenmmnalbpfbfcggh)

**From source:**

1. Download or clone this repository: `git clone https://github.com/HimanshuMittal01/itch-genre-filter.git`
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the `extension` folder.

## Use

Click the extension icon and type one genre or tag per line, written as it
appears on itch.io (for example `Horror` or `Visual Novel`). Changes apply to
open itch.io pages straight away.

## How it works

Game cards on itch.io browse pages only show a game's main genre, not its full
tag list. So the extension works in two passes:

1. **Instant:** each card's genre label is compared with your list.
2. **Background:** for games that pass, the extension fetches the game's own
   page and reads the genre and tags from its "More information" table. The
   result is saved locally for three weeks.

Background lookups are deliberately gentle on itch.io's servers: two at a time,
a pause between each, only for cards near the visible part of the page, and a
30-second back-off if the site asks it to slow down. Cards waiting for a lookup
are dimmed until they are cleared.

| File | Role |
|---|---|
| `extension/content.js` | Runs on itch.io pages: finds game cards, hides them, manages the lookup queue and the badge |
| `extension/background.js` | Fetches game pages and extracts tags |
| `extension/popup.html`, `popup.js` | The list editor |
| `extension/content.css` | Styles for hidden and dimmed cards and the badge |

## Privacy

The extension collects nothing. Your list and the saved tags stay in your
browser. See [PRIVACY.md](PRIVACY.md).

## Contributing

Issues and pull requests are welcome. If filtering stops working, itch.io has
probably changed its page markup; please [open an issue](https://github.com/HimanshuMittal01/itch-genre-filter/issues) with the page URL.

## Licence

[MIT](LICENSE)
