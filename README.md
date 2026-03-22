# TamperMonkey Scripts

A collection of free [Tampermonkey](https://www.tampermonkey.net/) userscripts by [@TheBrianGraf](https://x.com/TheBrianGraf) to improve your browsing experience.

## Scripts

### X Pro (TweetDeck) - Hide Pinned Posts

**File:** `xpro-hide-pinned-posts.user.js`

Hides pinned posts in all X Pro / TweetDeck columns so the newest tweets always show first. Pinned posts are useful for profile owners, but they get in the way when you're scanning a timeline for fresh content.

**How it works:**

- Detects elements marked as "Pinned" and hides their containing row
- Uses a `MutationObserver` to handle dynamically loaded content as you scroll or columns refresh
- Debounced to avoid performance issues from rapid DOM changes

**Supported sites:**

- `https://pro.x.com`
- `https://tweetdeck.twitter.com`

### LinkedIn Analytics Exporter

**File:** `LinkedIn-Analytics-Exporter.user.js`

Adds date pickers directly into the LinkedIn navbar so you can export your creator analytics as an XLSX file with one click — from any LinkedIn page.

**How it works:**

- Injects a compact date-range picker (From / To) into the LinkedIn navigation bar
- Clicking **Export** navigates to the analytics page with the chosen date range and automatically triggers the native Export button
- Intercepts LinkedIn's `window.open` download call so the file downloads in the background without navigating away from the page
- Stays in sync with the URL parameters when you're already on the analytics page
- Handles LinkedIn's SPA navigation so the panel persists as you browse

**Supported sites:**

- `https://www.linkedin.com`

## Installation

1. Install the [Tampermonkey](https://www.tampermonkey.net/) browser extension
2. Click on the `.user.js` file in this repo, then click **Raw** — Tampermonkey will prompt you to install it
3. Alternatively, open Tampermonkey's dashboard, create a new script, and paste the contents in

## License

Free to use and modify.
