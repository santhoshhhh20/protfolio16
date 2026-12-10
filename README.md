# Praveena S — Portfolio

A **Crimson Noir** portfolio built in plain HTML5, CSS3, and vanilla ES6+ JavaScript using `#02060E` / `#C50337` / `#FFFFFF` surfaces and Google Fonts `Space Grotesk` (display headings) + `Inter` (body, UI, and forms). Zero build steps, zero frameworks, and completely free to host.

## Project Structure

```text
/
├── index.html          # Full portfolio (Hero, Marquee, About, Skills, Projects, Contact, Footer)
├── 404.html            # Matching themed 404 page
├── css/
│   ├── base.css        # Global reset, #02060E/#C50337 theme, .hero-heading gradient, fade & reduced-motion rules
│   ├── layout.css      # Top navigation bar
│   ├── components.css  # ContactButton, LiveProjectButton, and accessible form controls
│   └── sections.css    # Circuit background, Hero, Marquee, About, white Skills list, sticky Projects, Contact & Footer
├── js/
│   ├── data.js         # All editable content & URLs on window.SITE_DATA
│   └── main.js         # Hydration, scroll Marquee, AnimatedText, sticky card scale & form validation
└── README.md           # Setup, editing, form endpoint, and deployment instructions
```

## Running Locally

1. **Direct file open**: Double-click `index.html` to open it in any browser.
2. **Local static server**:
   - Python: `python -m http.server 8080` (then visit `http://localhost:8080`)
   - VS Code: click **Go Live** with the Live Server extension.

## Editing Content (`js/data.js`)

Edit `window.SITE_DATA` in [`js/data.js`](js/data.js):
- `hero`: heading, tagline, and CTA label
- `marqueeImages`: 21 showcase GIF/image URLs
- `about`: animated paragraph copy and CTA label
- `skillsSection`: heading and 5 numbered items (`01`–`05`)
- `projects`: 3 sticky-stacking project cards (`number`, `category`, `title`, `liveUrl`, `images`)
- `contact`: `email`, `github`, `linkedin`, and optional `formEndpoint` (empty/`TODO` values are hidden automatically)

## Setting Up the Contact Form

1. **Formspree / JSON POST endpoint**: Paste your endpoint URL into `contact.formEndpoint` in [`js/data.js`](js/data.js).
2. **Mailto fallback**: Leave `formEndpoint` empty and set `contact.email` to open the visitor's prefilled email client on submit.

## Deploying (Free Static Hosting)

- **GitHub Pages**: Push to `main` → **Settings → Pages** → **Deploy from a branch** (`main`, `/ (root)`).
- **Netlify**: Drag and drop the folder at [Netlify Drop](https://app.netlify.com/drop) or connect your repo with no build command and publish directory `.`.
