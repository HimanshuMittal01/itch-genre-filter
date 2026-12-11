# Chrome Web Store listing

Copy-and-paste text for each field of the developer dashboard.

## Store listing tab

**Name** (comes from the manifest)

    Genre Filter for itch.io

**Summary** (comes from the manifest, 132 characters maximum)

    Hide games on itch.io by genre or tag. Exclude several at once, with infinite scroll support.

**Category:** Tools (under Productivity). Pick the closest match offered.

**Language:** English

**Detailed description**

    itch.io lets you browse for tags, but not exclude them. This extension adds the missing half.

    List the genres and tags you never want to see, such as Horror or Visual Novel, and matching games disappear from itch.io's browse and search pages.

    WHAT IT DOES
    • Exclude as many genres and tags as you like, not just one
    • Games whose main genre is on your list are hidden instantly
    • Other tags are checked quietly in the background, and remembered so each game is only checked once
    • Works with infinite scroll
    • A small badge shows how many games are being checked and how many are hidden. Click it to see what was filtered

    HOW TO USE IT
    1. Click the extension icon.
    2. Type one genre or tag per line, written as it appears on itch.io.
    3. Browse itch.io as usual.

    Games that are still being checked appear dimmed for a moment. The first visit to a page takes a few seconds to settle; after that it is instant.

    PRIVACY
    No account, no tracking, no ads. Your list and the saved tags stay in your browser. The extension only talks to itch.io.

    OPEN SOURCE
    The code is public under the MIT licence: https://github.com/HimanshuMittal01/itch-genre-filter

    This is an independent tool. It is not affiliated with or endorsed by itch.io.

**Graphics**

| Asset | Size | Status |
|---|---|---|
| Store icon | 128x128 | `extension/icons/icon128.png` |
| Small promo tile | 440x280 | `store/promo-tile-440x280.png` |
| Screenshots | 1280x800, at least 1, up to 5 | You need to take these |

Screenshot suggestions:
1. A browse page with the badge visible ("Checking 12 · 9 hidden").
2. The same page after clicking the badge, with filtered games outlined.
3. The popup open with a few entries in the list.

To get exactly 1280x800: open DevTools, switch on the device toolbar, set the
size to 1280 x 800, then choose "Capture screenshot" from the toolbar's
three-dot menu. The popup cannot be captured this way; use a normal screen
capture and crop it to the same proportions.

## Privacy practices tab

**Single purpose**

    Hides games on itch.io whose genre or tags match a list chosen by the user.

**Permission justification: storage**

    Saves the user's list of genres and tags to hide, and keeps a local record of each game's public genre and tags so the same game is not looked up twice.

**Permission justification: host permissions (itch.io and *.itch.io)**

    The content script runs on itch.io to hide matching game cards on browse and search pages. Game pages are hosted on creator subdomains (for example name.itch.io), so the extension needs access to those to read a game's public genre and tags. No other site is accessed.

**Remote code:** No, the extension does not use remote code.

**Data usage**

The extension sends nothing to the developer or to any third party. The
dashboard still asks you to declare data that is handled locally. My reading is
that the closest match is "Website content", because the extension reads game
listings and tags from itch.io pages; none of the other categories apply. This
is your declaration to make, so read the option wording before ticking.

Tick all three certifications (no selling of data, no use unrelated to the
single purpose, no use for creditworthiness or lending).

**Privacy policy URL**

    https://github.com/HimanshuMittal01/itch-genre-filter/blob/main/PRIVACY.md
