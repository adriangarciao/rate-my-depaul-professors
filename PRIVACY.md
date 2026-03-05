# Privacy Policy

**Rate My DePaul Professors** is a Chrome extension that displays RateMyProfessors ratings on DePaul University's Campus Connect class search pages.

## Data Collection

This extension does not collect, store, or transmit any personal data about you.

Specifically, it does NOT:

- Collect your name, email, student ID, or any identifying information
- Track which classes you view or search for
- Record your browsing history
- Store any data to disk or external servers
- Share any information with third parties

## What the Extension Does

When you visit a Campus Connect class search page, the extension:

1. Reads professor names from the page (these are already visible to you on screen)
2. Sends those professor names to the RateMyProfessors public API to retrieve ratings
3. Displays the returned ratings inline on the page

The only outbound network request made is to `https://www.ratemyprofessors.com/graphql` to fetch publicly available professor rating data. No personally identifiable information is included in these requests.

## Caching

Professor rating data is cached in memory (within the browser's extension service worker) to reduce redundant API calls. This cache is cleared automatically when the browser session ends or the extension is restarted. Nothing is written to `chrome.storage` or any persistent storage.

## Third-Party Services

Rating data is retrieved from [RateMyProfessors](https://www.ratemyprofessors.com). Their privacy policy applies to their service independently of this extension.

## Disclaimer

This extension is not affiliated with, endorsed by, or connected to DePaul University or RateMyProfessors. It is an independent, open-source tool.

## Contact

If you have questions or concerns about this privacy policy, please open an issue on the [GitHub repository](https://github.com/adriangarciao/rate-my-depaul-professors).
