// ==UserScript==
// @name         AWS Console Demo Name Masker
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  Replace account name and IAM user name with placeholders for demo recording
// @match        https://*.console.aws.amazon.com/*
// @match        https://console.aws.amazon.com/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    // Add more [from, to] pairs here if you spot other identifying strings
    const REPLACEMENTS = [
        ['instaclustr-devrel', 'example-company'],
        ['Brian', 'Alex'],
    ];

    const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'NOSCRIPT']);

    function replaceInTextNode(node) {
        let text = node.nodeValue;
        if (!text) return;
        let changed = false;
        for (const [from, to] of REPLACEMENTS) {
            if (text.includes(from)) {
                text = text.split(from).join(to);
                changed = true;
            }
        }
        if (changed) node.nodeValue = text;
    }

    function walk(root) {
        if (!root) return;
        if (root.nodeType === Node.TEXT_NODE) {
            replaceInTextNode(root);
            return;
        }
        if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return;
        if (root.nodeType === Node.ELEMENT_NODE && SKIP_TAGS.has(root.tagName)) return;

        if (root.nodeType === Node.ELEMENT_NODE) {
            for (const attr of ['title', 'aria-label', 'alt', 'placeholder']) {
                if (root.hasAttribute && root.hasAttribute(attr)) {
                    let val = root.getAttribute(attr);
                    let changed = false;
                    for (const [from, to] of REPLACEMENTS) {
                        if (val.includes(from)) {
                            val = val.split(from).join(to);
                            changed = true;
                        }
                    }
                    if (changed) root.setAttribute(attr, val);
                }
            }
        }

        for (const child of root.childNodes) walk(child);
    }

    walk(document.body);

    const observer = new MutationObserver((mutations) => {
        for (const m of mutations) {
            if (m.type === 'characterData') {
                replaceInTextNode(m.target);
            } else if (m.type === 'attributes') {
                walk(m.target);
            } else {
                m.addedNodes.forEach(n => walk(n));
            }
        }
    });

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['title', 'aria-label', 'alt', 'placeholder'],
    });
})();
