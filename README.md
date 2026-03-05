# Rate My DePaul Professors

A Chrome extension that displays RateMyProfessors ratings directly on DePaul University's Campus Connect class search pages.

**Stop switching between tabs.** See professor ratings right where you need them when registering for classes.

> This project is not affiliated with, endorsed by, or connected to DePaul University or RateMyProfessors. It is an independent tool created by a student to help fellow students make informed decisions about their course selections.

## Features

- **Instant Ratings**: See RateMyProfessors quality ratings (1-5) displayed next to professor names
- **Difficulty Indicator**: Know how challenging a professor's classes are
- **Would Take Again %**: See what percentage of students would take the professor again
- **Quick Links**: Click any rating to view the full RateMyProfessors page
- **Smart Caching**: Ratings are cached to reduce load times
- **Color Coded**: Green (good), yellow (average), orange/red (poor) ratings
- **Student Tags**: See up to 3 of the most common student-submitted tags per professor

## Installation

### Option 1: Install from Chrome Web Store (Coming Soon)

*Link will be added once the extension is published*

### Option 2: Install Directly from Source

1. **Download or Clone this Repository**
   ```bash
   git clone https://github.com/adriangarciao/rate-my-depaul-professors.git
   ```
   Or download as ZIP and extract

2. **Open Chrome Extensions Page**
   - Navigate to `chrome://extensions` in your browser
   - Or go to Menu > More Tools > Extensions

3. **Enable Developer Mode**
   - Toggle "Developer mode" switch in the top right corner

4. **Load the Extension**
   - Click "Load unpacked"
   - Select the `rate-my-depaul-professors` folder (the one containing `manifest.json`)

5. **Done**
   - Navigate to [Campus Connect](https://campusconnect.depaul.edu) and search for classes
   - Ratings will appear next to professor names automatically

## Rating Badge Reference

- **Green badge (4.0+)**: Highly rated professor
- **Yellow badge (3.0-3.9)**: Average rating
- **Orange badge (2.0-2.9)**: Below average
- **Red badge (<2.0)**: Poorly rated
- **Gray "NR"**: Professor has no ratings yet
- **Gray "Not on RMP"**: Professor not found on RateMyProfessors

## How It Works

1. The extension monitors DePaul's class search pages
2. When it finds professor names, it queries the RateMyProfessors GraphQL API
3. Ratings are displayed as color-coded badges next to each professor
4. Click any badge to view the full professor page on RateMyProfessors

## Privacy

See [PRIVACY.md](PRIVACY.md) for the full privacy policy.

This extension does not collect, store, or transmit any personal data. It only reads professor names from the page and fetches their public ratings from RateMyProfessors.

## Development

### Project Structure

```
rate-my-depaul-professors/
├── manifest.json      # Extension configuration
├── background.js      # Service worker (handles API calls)
├── content.js         # Injects ratings into pages
├── styles.css         # Rating badge styles
├── assets/            # Icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── PRIVACY.md
└── README.md
```

### Building

No build step required. The extension runs directly from source.

### Testing

1. Make changes to the code
2. Go to `chrome://extensions`
3. Click the refresh icon on the extension card
4. Reload the class search page

### Customizing for Other Universities

1. Find your school's RateMyProfessors ID:
   - Go to `https://www.ratemyprofessors.com/school/YOUR_SCHOOL`
   - The number in the URL is your school ID

2. Update `background.js`:
   ```javascript
   const DEPAUL_SCHOOL_ID = 'U2Nob29sLVlPVVJfSUQ='; // Base64 encode "School-YOUR_ID"
   ```

3. Update `manifest.json`:
   - Change the name and description
   - Update the `matches` URLs to your school's registration system

4. Update `content.js`:
   - Modify the `selectors` array to match your school's HTML structure

## Contributing

Contributions are welcome. Feel free to report bugs, suggest features, or submit pull requests.

## Credits

- Inspired by [RateMyASUProfessors](https://github.com/dnhuan/RateMyASUProfessors) by [@dnhuan](https://github.com/dnhuan)
- Rating data provided by [RateMyProfessors](https://www.ratemyprofessors.com)

## License

This project is licensed under the Apache License 2.0 - see the [LICENSE](LICENSE) file for details.
