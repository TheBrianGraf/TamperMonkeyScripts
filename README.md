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

## Installation

1. Install the [Tampermonkey](https://www.tampermonkey.net/) browser extension
2. Click on the `.user.js` file in this repo, then click **Raw** — Tampermonkey will prompt you to install it
3. Alternatively, open Tampermonkey's dashboard, create a new script, and paste the contents in

## License

Free to use and modify.
