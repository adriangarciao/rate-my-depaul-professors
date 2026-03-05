# Rate My DePaul Professors - Chrome Extension

## What This Project Is

A Manifest V3 Chrome browser extension that overlays RateMyProfessors (RMP) ratings directly onto DePaul University's Campus Connect class registration pages. Students can see professor quality, difficulty, and "would take again" percentage without leaving the scheduling tool.

## Architecture

```
manifest.json   - Extension config (MV3, permissions, content script rules)
background.js   - Service worker: handles all RMP GraphQL API calls + in-memory cache
content.js      - DOM injector: scans pages for professor names, adds rating badges
styles.css      - Badge/tooltip styles (color-coded, dark mode, reduced motion support)
assets/         - Extension icons (16px, 48px, 128px)
```

## How It Works

1. Content script activates on `campusconnect.depaul.edu` and DePaul schedule/class search pages
2. DOM selectors scan for professor name elements. Confirmed working selector: `span[id*="SSR_CLSRCH_F_WK_SSR_INSTR_LONG"]` (verified via DOM inspection on Campus Connect class search page)
3. Names are sent via `chrome.runtime.sendMessage` to the background service worker
4. Background script queries `https://www.ratemyprofessors.com/graphql` with a GraphQL search query, filtering by DePaul's school ID (`U2Nob29sLTEzODk=` = Base64 "School-1389")
5. Results are cached in-memory (`Map`) per session to avoid duplicate API calls
6. Compact color-coded badges are injected next to professor names inline

## Key Constants

- `DEPAUL_SCHOOL_ID` = `U2Nob29sLTEzODk=` (Base64 "School-1389")
- `AUTH_TOKEN` = `dGVzdDp0ZXN0` (Base64 "test:test" - public RMP API credential)
- RMP GraphQL endpoint: `https://www.ratemyprofessors.com/graphql`

## Rating Color Scale

- Green: 4.0+
- Yellow/Gold: 3.0-3.9
- Orange: 2.0-2.9
- Red: below 2.0
- Difficulty scale is inverted (lower = greener)

## Security Notes

No build step needed - load unpacked directly from source. The following issues were identified and resolved:

- Removed unused `storage` permission from `manifest.json` (least-privilege)
- Fixed XSS risk in `content.js`: anchor `href` values from API data now use `document.createElement` + `setAttribute` instead of `innerHTML` string interpolation
- Removed overly broad `tr td:nth-child(4)` and `tr td:nth-child(5)` selectors that caused unnecessary API calls for non-professor content

## Privacy Confirmation

The extension does NOT:
- Collect, store, or transmit any student data
- Track browsing history
- Write anything to `chrome.storage`
- Send any user-identifying information anywhere

It only reads professor name text from the DePaul DOM, queries RMP for public ratings, and displays the result inline. The in-memory cache is cleared on page reload.
