// ==UserScript==
// @name         X Pro (TweetDeck) - Hide Pinned Posts
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  Hides pinned posts in all X Pro / TweetDeck columns so newest tweets always show first
// @author       Brian Graf (https://x.com/TheBrianGraf)
// @match        https://pro.x.com/*
// @match        https://tweetdeck.twitter.com/*
// @grant        none
// ==/UserScript==
(function () {
  'use strict';
  const HIDE_DELAY_MS = 300; // Debounce delay in ms
  let debounceTimer = null;
  /**
   * Finds all visible pinned posts and hides their cellInnerDiv container.
   */
  function hidePinnedPosts() {
    const socialContextEls = document.querySelectorAll(
      '[data-testid="socialContext"]'
    );
    for (const el of socialContextEls) {
      if (el.textContent.trim() !== 'Pinned') continue;
      // Walk up to find the cellInnerDiv ancestor
      let ancestor = el;
      for (let i = 0; i < 25; i++) {
        if (!ancestor) break;
        if (ancestor.getAttribute('data-testid') === 'cellInnerDiv') {
          if (ancestor.style.display !== 'none') {
            ancestor.style.setProperty('display', 'none', 'important');
          }
          break;
        }
        ancestor = ancestor.parentElement;
      }
    }
  }
  /**
   * Debounced wrapper so we don't thrash on rapid DOM mutations.
   */
  function schedulHide() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(hidePinnedPosts, HIDE_DELAY_MS);
  }
  // Run once on initial load
  hidePinnedPosts();
  // Watch for new tweets being loaded (TweetDeck uses a virtual list that
  // constantly adds/removes DOM nodes as you scroll or columns refresh)
  const observer = new MutationObserver((mutations) => {
    // Only act if something relevant was added
    const hasNewNodes = mutations.some(
      (m) => m.type === 'childList' && m.addedNodes.length > 0
    );
    if (hasNewNodes) schedulHide();
  });
  // Observe the entire document body since columns can be added/removed
  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });
  console.log('[Hide Pinned] Script active — watching for pinned posts.');
})();
