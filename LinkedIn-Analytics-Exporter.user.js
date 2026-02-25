// ==UserScript==
// @name         LinkedIn Analytics Exporter
// @namespace    http://tampermonkey.net/
// @version      2.0
// @description  Adds date pickers to the LinkedIn navbar and exports analytics XLSX with one click
// @author       Brian Graf (@TheBrianGraf)
// @match        https://www.linkedin.com/*
// @grant        GM_download
// @run-at       document-idle
// ==/UserScript==
(function () {
  'use strict';
  // ─── helpers ────────────────────────────────────────────────────────────
  function todayStr(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().slice(0, 10);
  }
  function getAnalyticsParam(key) {
    if (!window.location.pathname.includes('/analytics/creator/content')) return null;
    return new URLSearchParams(window.location.search).get(key);
  }
  function buildAnalyticsUrl(startDate, endDate) {
    return `https://www.linkedin.com/analytics/creator/content/?startDate=${startDate}&endDate=${endDate}&metricType=IMPRESSIONS&timeRange=custom`;
  }
  function showToast(msg) {
    const t = document.createElement('div');
    t.textContent = msg;
    Object.assign(t.style, {
      position: 'fixed', bottom: '32px', right: '32px', zIndex: 99999,
      background: '#057642', color: '#fff', padding: '10px 18px',
      borderRadius: '6px', fontSize: '14px', fontFamily: 'sans-serif',
      boxShadow: '0 4px 12px rgba(0,0,0,.25)', opacity: '1',
      transition: 'opacity .4s',
    });
    document.body.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 500); }, 3500);
  }
  // ─── intercept window.open (only on the analytics page) ─────────────────
  // LinkedIn's Export button calls window.open(signedAmbryUrl, '_self').
  // We intercept it and use GM_download so the page never navigates away.
  const _origOpen = window.open.bind(window);
  window.open = function (url, target, ...rest) {
    if (typeof url === 'string' && url.includes('/ambry/')) {
      const filenameMatch = url.match(/x-ambry-um-filename=([^&]+)/);
      const filename = filenameMatch
        ? decodeURIComponent(filenameMatch[1])
        : 'LinkedIn_Analytics.xlsx';
      GM_download({
        url: url,
        name: filename,
        onload:  () => showToast('✅ Downloaded: ' + filename),
        onerror: () => {
          // Fallback: hidden anchor click
          const a = document.createElement('a');
          a.href = url; a.download = filename;
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          showToast('⬇️ Download triggered: ' + filename);
        },
      });
      return null; // prevent navigation
    }
    return _origOpen(url, target, ...rest);
  };
  // ─── inject CSS via createElement (avoids CSP/innerHTML sanitisation) ───
  function injectStyles() {
    if (document.getElementById('li-exporter-styles')) return;
    const style = document.createElement('style');
    style.id = 'li-exporter-styles';
    style.textContent = `
      #li-exporter-nav-item {
        display: flex;
        align-items: center;
        padding: 0 8px;
        height: 52px;   /* match navbar height */
      }
      #li-exporter-nav-item .li-exp-inner {
        display: flex;
        align-items: center;
        gap: 6px;
        background: #fff;
        border: 1px solid #d0d0d0;
        border-radius: 8px;
        padding: 5px 10px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        font-size: 12px;
        color: #333;
        box-shadow: 0 1px 4px rgba(0,0,0,.1);
        white-space: nowrap;
      }
      #li-exporter-nav-item label {
        font-weight: 600;
        color: #555;
        cursor: default;
        font-size: 11px;
      }
      #li-exporter-nav-item input[type=date] {
        border: 1px solid #c0c0c0;
        border-radius: 4px;
        padding: 3px 5px;
        font-size: 11px;
        cursor: pointer;
        color: #333;
        background: #fafafa;
      }
      #li-exporter-nav-item input[type=date]:focus {
        outline: 2px solid #0a66c2;
        outline-offset: 1px;
      }
      #li-exporter-nav-item .li-exp-sep {
        color: #aaa;
        font-size: 11px;
      }
      #li-exporter-nav-item .li-exp-btn {
        background: #0a66c2;
        color: #fff;
        border: none;
        border-radius: 4px;
        padding: 4px 9px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        font-family: inherit;
      }
      #li-exporter-nav-item .li-exp-btn:hover {
        background: #004182;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }
  // ─── build and insert the navbar panel ──────────────────────────────────
  function injectNavPanel() {
    if (document.getElementById('li-exporter-nav-item')) return;
    const today         = todayStr();
    const defaultStart  = getAnalyticsParam('startDate') || todayStr(-30);
    const defaultEnd    = getAnalyticsParam('endDate')   || today;
    // Build elements manually — no innerHTML with <style>
    const li = document.createElement('li');
    li.id = 'li-exporter-nav-item';
    li.className = 'global-nav__primary-item';
    const inner = document.createElement('div');
    inner.className = 'li-exp-inner';
    const labelFrom = document.createElement('label');
    labelFrom.htmlFor = 'li-exp-start';
    labelFrom.textContent = '📅 From';
    const startInput = document.createElement('input');
    startInput.type = 'date';
    startInput.id   = 'li-exp-start';
    startInput.value = defaultStart;
    startInput.max   = today;
    const sep = document.createElement('span');
    sep.className = 'li-exp-sep';
    sep.textContent = '→';
    const labelTo = document.createElement('label');
    labelTo.htmlFor = 'li-exp-end';
    labelTo.textContent = 'To';
    const endInput = document.createElement('input');
    endInput.type  = 'date';
    endInput.id    = 'li-exp-end';
    endInput.value = defaultEnd;
    endInput.max   = today;
    const exportBtn = document.createElement('button');
    exportBtn.className = 'li-exp-btn';
    exportBtn.textContent = '⬇ Export';
    exportBtn.title = 'Navigate to analytics page and download XLSX';
    inner.append(labelFrom, startInput, sep, labelTo, endInput, exportBtn);
    li.appendChild(inner);
    // ── wire up the Export button ──────────────────────────────────────────
    exportBtn.addEventListener('click', () => {
      const s = startInput.value;
      const e = endInput.value;
      if (!s || !e) { showToast('⚠️ Please choose both dates'); return; }
      if (s > e)    { showToast('⚠️ Start date must be before end date'); return; }
      const targetUrl = buildAnalyticsUrl(s, e);
      const onAnalyticsPage = window.location.pathname.includes('/analytics/creator/content');
      if (onAnalyticsPage) {
        // Already on the analytics page — just navigate to the new date range;
        // window.open intercept above will catch the subsequent Export click.
        const currentUrl = buildAnalyticsUrl(
          new URLSearchParams(window.location.search).get('startDate') || '',
          new URLSearchParams(window.location.search).get('endDate') || ''
        );
        if (window.location.href === targetUrl) {
          // Dates already match — click the native Export button directly
          const nativeExport = Array.from(document.querySelectorAll('button'))
            .find(b => b.textContent.trim() === 'Export');
          if (nativeExport) {
            nativeExport.click();
          } else {
            showToast('⚠️ Could not find the Export button on page');
          }
        } else {
          showToast('🔄 Updating date range…');
          window.location.href = targetUrl;
        }
      } else {
        // Navigate to analytics page; on arrival the script will auto-click Export
        sessionStorage.setItem('li-exp-auto-export', '1');
        window.location.href = targetUrl;
      }
    });
    // ── insert after the Home <li> ─────────────────────────────────────────
    const primaryList = document.querySelector('ul.global-nav__primary-items');
    if (!primaryList) return; // nav not ready yet
    const homeLi = primaryList.querySelector('li.global-nav__primary-item');
    if (homeLi && homeLi.nextSibling) {
      primaryList.insertBefore(li, homeLi.nextSibling);
    } else if (homeLi) {
      primaryList.appendChild(li);
    } else {
      primaryList.prepend(li);
    }
  }
  // ─── auto-export on arrival (triggered by navbar Export click) ──────────
  function maybeAutoExport() {
    if (sessionStorage.getItem('li-exp-auto-export') !== '1') return;
    sessionStorage.removeItem('li-exp-auto-export');
    // Wait a moment for the page data to load, then click the native Export btn
    const attempt = (tries = 0) => {
      const btn = Array.from(document.querySelectorAll('button'))
        .find(b => b.textContent.trim() === 'Export');
      if (btn) {
        showToast('✅ Analytics loaded — starting download…');
        setTimeout(() => btn.click(), 500);
      } else if (tries < 20) {
        setTimeout(() => attempt(tries + 1), 500);
      } else {
        showToast('⚠️ Page loaded but Export button not found');
      }
    };
    attempt();
  }
  // ─── keep the panel's dates in sync when on the analytics page ──────────
  function syncDatesToUrl() {
    const s = getAnalyticsParam('startDate');
    const e = getAnalyticsParam('endDate');
    const si = document.getElementById('li-exp-start');
    const ei = document.getElementById('li-exp-end');
    if (si && s) si.value = s;
    if (ei && e) ei.value = e;
  }
  // ─── wait for the navbar, then inject ───────────────────────────────────
  function waitForNav(cb, maxMs = 15000) {
    const el = document.querySelector('ul.global-nav__primary-items');
    if (el) { cb(); return; }
    const start = Date.now();
    const obs = new MutationObserver(() => {
      if (document.querySelector('ul.global-nav__primary-items')) {
        obs.disconnect();
        cb();
      } else if (Date.now() - start > maxMs) {
        obs.disconnect();
      }
    });
    obs.observe(document.documentElement, { childList: true, subtree: true });
  }
  // ─── init ────────────────────────────────────────────────────────────────
  waitForNav(() => {
    injectStyles();
    injectNavPanel();
    syncDatesToUrl();
    maybeAutoExport();
  });
  // Re-inject on SPA navigations
  const _origPushState = history.pushState.bind(history);
  history.pushState = function (...args) {
    _origPushState(...args);
    setTimeout(() => { injectNavPanel(); syncDatesToUrl(); }, 600);
  };
  window.addEventListener('popstate', () => {
    setTimeout(() => { injectNavPanel(); syncDatesToUrl(); }, 600);
  });
})();
