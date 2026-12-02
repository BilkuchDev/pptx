# تېخنىكىلىق ئۆلچەم ھۆججىتى (SPEC)
## ئۇيغۇر سىلايد لايىھەلەش مەركىزى — Chrome Extension Manifest V3

**نەشرى:** 1.0.0  
**ماسلىشىشچانلىق:** Chrome 116+ / Chromium Manifest V3  
**ھۆججەت مۇناسىۋىتى:** `PRD.md` ۋە `design/style.md` بىلەن تولۇق بىردەك.

---

## 1. سىستېما قۇرۇلمىسى (Architecture)

بۇ سىستېما پۈتۈنلەي ئىشلەتكۈچى تەرەپتە (Client-Side, Local-First) ئىجرا بولىدىغان مودۇللۇق قۇرۇلمىدا لايىھەلەنگەن. ئارقا مۇلازىمېتىر (Backend) يوق؛ بارلىق مەنتىقە تۆۋەندىكى قاتلاملارغا ئايرىلىدۇ:

1. **كۆرۈنمە يۈز قاتلىمى (`popup.html`):** Semantically توغرا HTML5 قۇرۇلمىسى، CSS Variables ئاساسىدىكى لايىھە سىستېمىسى (`<style>` ئىچىدە) ۋە قولايلىق (ARIA) بەلگىلىرى.
2. **ئىجرا ۋە ھالەت قاتلىمى (`popup.js`):** مەركەزلىك State Store، بىخەتەر DOM رەندەر ماتورى، Event Delegation، كىرگۈزۈش تەكشۈرۈش (Validation) ۋە چىقىرىش (Export/Import) مودۇلى.
3. **ساقلاش ماسلاشتۇرغۇچ قاتلىمى (`StorageAdapter`):** `chrome.storage.local` نى ئاساس قىلىپ ئىشلەيدىغان، شۇنداقلا كېڭەيتىلمە سىرتىدىكى سىناق مۇھىتىدا `localStorage` غا ئاپتوماتىك ماسلىشىدىغان بىر تۇتاش Async API.

**تېخنىكىلىق قارار سەۋەبى:** سىرتقى Framework ياكى Build قورالىغا تايانمايدىغان ساپ Vanilla ES2022 + HTML5 + CSS3 قۇرۇلمىسى Chrome Extension Manifest V3 دا نۆل بىخەتەرلىك يېرىقى، تېز قوزغىلىش (Cold Start < 30ms) ۋە بىۋاسىتە تەكشۈرۈشچانلىقنى كاپالەتلەندۈرىدۇ.

---

## 2. Chrome Extension Manifest V3 قۇرۇلمىسى

`manifest.json` قۇرۇلمىسى:

- `"manifest_version": 3`: Chrome نىڭ زامانىۋى بىخەتەرلىك ئۆلچىمى.
- `"action.default_popup": "popup.html"`: كېڭەيتىلمە چېكىلگەندە ئېچىلىدىغان ئاساسىي باشقۇرۇش مەركىزى.
- `"permissions": ["storage"]`: پەقەت يەرلىك سانلىق مەلۇمات ساقلاش ئۈچۈن زۆرۈر بولغان بىردىنبىر ئىجازەت.
- `"content_security_policy"`: `"extension_pages": "default-src 'self'; script-src 'self'; object-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; base-uri 'self'; form-action 'self';"`
- **Icon قارارى:** تۈر قۇرۇلمىسىدا قوشۇمچە رەسىم ھۆججەتلىرى تەلەپ قىلىنمىغانلىقى ئۈچۈن، مەۋجۇت بولمىغان PNG يوللىرىنى `manifest.json` غا يازمايمىز. بۇ Chrome نىڭ «رەسىم تېپىلمىدى» دېگەن قاچىلاش خاتالىقىنى پۈتۈنلەي ئالدىنى ئالىدۇ.

---

## 3. HTML قۇرۇلمىسى

- يىلتىز بەلگە: `<html lang="ug" dir="rtl">`.
- 4 ئاساسىي قۇرۇلما رايونى:
  1. **ئۈستى باشقۇرۇش سىزىقى (`<header>`):** ماركا ئىسمى، كۆرۈنۈش بۆلەك تاللىغۇچلىرى (سىلايدلار، PRD، SPEC، ئۇسلۇب، مەخپىيەتلىك) ۋە تېما ئالماشتۇرغۇچ.
  2. **ئاساسىي خىزمەت رايونى (`<main>`):** تاللانغان بۆلەككە ئاساسەن سىلايد تىزىملىكى + تەھرىرلىگۈچ + جانلىق كۆرۈپ تەكشۈرۈش ياكى ھۆججەت/ئۇسلۇب/ساقلاش تاختىسى.
  3. **جەزملەشتۈرۈش كۆزنىكى (`<dialog>` / Modal):** ئۆچۈرۈش ياكى ئەسلىگە كەلتۈرۈش ئۈچۈن بىخەتەر، `window.confirm` سىز ئىچكى كۆزنەك.
  4. **ئۇقتۇرۇش رايونى (`role="status" aria-live="polite"`):** ساقلاش، كۆچۈرۈش ۋە خاتالىق ئۇچۇرلىرىنى كۆرسىتىش.
- بارلىق `id` قىممەتلىرى ئۆزگىچە بولىدۇ؛ ھېچقانداق `onclick` ياكى `<script>...</script>` ئىچكى كودى يوق.
- `<script src="popup.js" defer></script>` ئارقىلىق ئايرىم JS ھۆججىتى ئۇلىنىدۇ.

---

## 4. CSS لايىھە سىستېمىسى

بارلىق ئۇسلۇبلار `popup.html` ئىچىدىكى `<style>` بۆلىكىدە CSS Custom Properties ئارقىلىق تەشكىللىنىدۇ:

- `:root` (Light Mode) ۋە `[data-theme="dark"]` (Dark Mode) رەڭ ئۆزگەرگۈچىلىرى.
- CSS Logical Properties (`padding-inline`, `margin-inline-start`, `border-inline-end`) ئارقىلىق مۇكەممەل RTL ماسلىشىش.
- `@media (prefers-reduced-motion: reduce)` ئارقىلىق ھەرىكەتنى ئازايتىش تەڭشىكىگە ھۆرمەت قىلىش.
- `p` ئابزاسلىرى ئۈچۈن `text-align: justify; text-justify: inter-word; text-indent: 1.75em;`.

---

## 5. JavaScript مودۇللىرى ۋە ئىقتىدارلىرى

`popup.js` ئىچىدە مەسئۇلىيەت ئېنىق ئايرىلغان ئىچكى مودۇللار (`'use strict'` ۋە IIFE قاپلىمىسى بىلەن Global Scope بۇلغىنىشىنى توسۇش):

1. `CONSTANTS & DEFAULTS`: ساقلاش ئاچقۇچى، سۈكۈتتىكى ئۇيغۇرچە ئۈلگە سىلايدلار، PRD/SPEC/Style قۇرۇلما سانلىق مەلۇماتلىرى.
2. `Validator`: بارلىق كىرگۈزۈشلەرنىڭ تىپى، ئۇزۇنلۇقى ۋە قۇرۇلمىسىنى تەكشۈرۈش، XSS خەۋپىنى يوقىتىش (`escapeHtml` پەقەت HTML ھۆججەت چىقىرىش ئۈچۈن).
3. `StorageAdapter`: `chrome.storage.local` ۋە `localStorage` نى بىرلەشتۈرىدىغان Async ساقلاش قاتلىمى.
4. `StateStore`: مەركەزلىك ھالەت (`slides`, `activeSlideId`, `activeTab`, `searchQuery`, `theme`, `checklist`, `notes`) ۋە يېڭىلاش مەنتىقىسى.
5. `ThemeManager`: `light` / `dark` / `system` ھالەتلىرىنى `matchMedia('(prefers-color-scheme: dark)')` بىلەن باشقۇرۇش.
6. `Renderer`: پەقەت بىخەتەر DOM API (`createElement`, `textContent`, `replaceChildren`) بىلەن كۆرۈنمە يۈزنى يېڭىلاش.
7. `Exporter`: JSON زاپاسلاش، JSON ئوقۇپ تەكشۈرۈش ۋە مۇستەقىل ئىجرا بولىدىغان RTL HTML تونۇشتۇرۇش ھۆججىتى ياساش.
8. `EventController`: بارلىق كۇنۇپكا، فورما، ئىزدەش ۋە Modal ھەرىكەتلىرىنى `try/catch` بىلەن بىر تەرەپ قىلىش.

---

## 6. سانلىق مەلۇمات باشقۇرۇش ئۇسۇلى

- سانلىق مەلۇماتلار بىردىنبىر نەشرلىك (Versioned) JSON ئوبيېكتى سۈپىتىدە ساقلىنىدۇ (`schemaVersion: 1`).
- تەھرىرلەش جەريانىدا 220ms Debounce بىلەن ئاپتوماتىك ساقلىنىدۇ، شۇنداقلا «ساقلاش» كۇنۇپكىسى بىلەن دەرھال مەجبۇرىي ساقلاشقا بولىدۇ.
- يېڭىلانغان ھەر قېتىمدا `updatedAt` ISO ۋاقىت بەلگىسى خاتىرىلىنىدۇ.

---

## 7. Local Storage قۇرۇلمىسى

ساقلاش ئاچقۇچى: `uyghur_slide_studio_v1`

```json
{
  "schemaVersion": 1,
  "theme": "system",
  "activeSlideId": "slide-1",
  "slides": [
    {
      "id": "slide-1",
      "title": "سىلايد ماۋزۇسى",
      "subtitle": "قوشۇمچە ماۋزۇ",
      "layout": "hero",
      "surface": "forest",
      "body": "ئاساسىي مەزمۇن ئابزاسى...",
      "bullets": ["بىرىنچى نۇقتا", "ئىككىنچى نۇقتا"],
      "speakerNotes": "نۇتۇق ئىزاھاتى",
      "updatedAt": "2026-12-01T12:00:00.000Z"
    }
  ],
  "checklist": {
    "prd_rtl": true,
    "spec_csp": true
  },
  "projectNotes": "تۈرگە ئائىت يەرلىك ئىزاھات"
}
```

---

## 8. ئىشلەتكۈچى ھەرىكەتلىرى ۋە Event Handling

- بارلىق ھەرىكەتلەر `addEventListener` ئارقىلىق `DOMContentLoaded` دا باغلىنىدۇ.
- تىزىملىكتىكى سىلايدلار ۋە كۇنۇپكىلار Event Delegation (`data-action`, `data-id`) بىلەن باشقۇرۇلىدۇ، بۇ ئىچكى ساقلىغۇچ ئېقىپ كېتىشىنى (Memory Leak) توسىدۇ.
- كۇنۇپكا تاختىسى قولايلىقى: `Escape` ئارقىلىق Modal نى تاقاش، `Enter` بىلەن تاللاش.

---

## 9. UI State Management

بارلىق كۆرۈنۈش ھالىتى بىرلا `state` ئوبيېكتىدىن كېلىدۇ (Single Source of Truth):

- `activeTab`: `'studio' | 'prd' | 'spec' | 'style' | 'privacy'`
- `selectedSlideId`: نۆۋەتتە تەھرىرلىنىۋاتقان سىلايد ID سى.
- `searchQuery`: سىلايد تىزىملىكىنى سۈزۈش تېكىستى.
- `pendingConfirm`: جەزملەشتۈرۈش كۆزنىكىنىڭ ھەرىكەت مەنبەسى.
- ھەر قانداق ئۆزگىرىش: `Action -> Validate -> Update State -> Persist -> Re-render -> Toast Feedback`.

---

## 10. خاتالىق بىر تەرەپ قىلىش (Error Handling)

- بارلىق Async ساقلاش، JSON ئوقۇش، ھۆججەت چىقىرىش ۋە كۆچۈرۈش جەريانلىرى `try/catch` ئىچىدە ئىجرا قىلىنىدۇ.
- خاتالىق كۆرۈلگەندە ئىشلەتكۈچىگە چۈشىنىشلىك، مەخپىي ئۇچۇر ئاشكارىلىمايدىغان ئۇيغۇرچە ئۇچۇر چىقىرىلىدۇ.
- چەكتىن ئاشقان ھۆججەت (2MB دىن چوڭ JSON) ياكى خاتا قۇرۇلمىلىق JSON يۈكلەنگەندە بىخەتەر رەت قىلىنىدۇ.

---

## 11. بىخەتەرلىك لايىھەسى

- `innerHTML` ئىشلەتكۈچى سانلىق مەلۇماتلىرى بىلەن قەتئىي ئىشلىتىلمەيدۇ.
- سىلايد HTML چىقىرىش جەريانىدا بارلىق تېكىستلەر `&`, `<`, `>`, `"`, `'` بويىچە Escaping قىلىنىدۇ.
- `eval`, `new Function`, `setTimeout(string)` قەتئىي ئىشلىتىلمەيدۇ.
- ھېچقانداق سىرتقى URL غا `fetch` ياكى `XMLHttpRequest` يوللانمايدۇ.

---

## 12. CSP تەلىپى

```json
"content_security_policy": {
  "extension_pages": "default-src 'self'; script-src 'self'; object-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; base-uri 'self'; form-action 'self';"
}
```

**سەۋەبى:**
- `script-src 'self'`: پەقەت يەرلىك `popup.js` ئىجرا بولىدۇ؛ Inline JS ۋە سىرتقى JS توسۇلىدۇ.
- `object-src 'none'`: Plugin خەۋپىنى يوقىتىدۇ.
- `style-src 'self' 'unsafe-inline'`: `popup.html` ئىچىدىكى `<style>` بۆلىكىنىڭ ئىشلىشىگە رۇخسەت قىلىدۇ.
- `connect-src 'none'`: توركۆرگۈچ سەۋىيەسىدە بارلىق سىرتقى تور ئۇلىنىشلىرىنى توسۇپ، Local-First ۋەدىسىنى تېخنىكىلىق كاپالەتلەندۈرىدۇ.

---

## 13. ئىجازەت باشقۇرۇش

| ئىجازەت | ھالەت | سەۋەبى |
|---|---|---|
| `storage` | تەلەپ قىلىندى | سىلايد، تېما ۋە ئىزاھاتلارنى `chrome.storage.local` دا يەرلىك ساقلاش ئۈچۈن. |
| `tabs` / `activeTab` | تەلەپ قىلىنمىدى | تور بەتلىرىگە كىرىش ئېھتىياجى يوق. |
| `host_permissions` | تەلەپ قىلىنمىدى | ھېچقانداق تور بېكەتكە ياكى API غا ئۇلانمايدۇ. |

---

## 14. RTL ۋە خەت نۇسخىسىنى بىر تەرەپ قىلىش

- بارلىق Layout ئوقى RTL بويىچە قۇرۇلىدۇ.
- يۆنىلىشلىك بەلگىلەر (ئالدىنقى/كېيىنكى ئىسترېلكا) ئوڭدىن سولغا ئوقۇش لوگىكىسىغا ماسلاشتۇرۇلىدۇ.
- فونت تىزىملىكى ئۇيغۇرچە سىستېما فونتلىرىنى ئالدىنقى ئورۇنغا قويىدۇ، قاچىلانمىغان ئەھۋالدا سىستېما زاپاس فونتلىرى بىلەن گىلىف ئۈزۈلۈپ قالمايدۇ.

---

## 15. ماسلىشىشچان لايىھە (Responsive Design)

- Chrome Popup ئاساسىي كەڭلىكى: `760px`، ئېگىزلىكى: `580px` (`max-width: 100vw; max-height: 100vh`).
- `640px` دىن تار ئېكرانلاردا قوش تۈۋرۈك (Sidebar + Editor) ئاپتوماتىك بىر تۈۋرۈك شەكلىگە ئۆتىدۇ.

---

## 16. سىناق پىلانى

1. **Manifest دەلىللەش:** JSON قۇرۇلمىسى، MV3 بۆلەكلىرى، ئىجازەت ۋە CSP تەكشۈرۈش.
2. **HTML/DOM تەكشۈرۈش:** `id` ئۆزگىچىلىكى، RTL خاسلىقى، Inline JS يوقلۇقىنى تەكشۈرۈش.
3. **JS سىنتاكسىس ۋە مەنتىقە سىنىقى:** `node --check popup.js` ۋە يەرلىك ساقلاش/تەكشۈرۈش مەنتىقىسىنى سىناش.
4. **بىخەتەرلىك سىنىقى:** XSS تېكىست كىرگۈزۈش، چەكلەنگەن API (`eval`, `innerHTML`, `fetch`) ئىزدەش.
5. **UI/UX ۋە ئاتالغۇ سىنىقى:** Dark/Light ھالەت، RTL تەڭلەش، چەكلەنگەن ئاتالغۇلارنىڭ يوقلۇقىنى تەكشۈرۈش.

---

## 17. كود سۈپىتى ئۆلچىمى

- قاتتىق ھالەت (`'use strict'`), ئېنىق ئىسىم قويۇش، كىچىك ۋە قايتا ئىشلەتكىلى بولىدىغان فۇنكسىيەلەر.
- ھېچقانداق `TODO`، چالا كود ياكى ئىشلەتمەيدىغان ئۆزگەرگۈچى يوق.

---

## 18. ئىقتىدارنى كېڭەيتىش پىلانى

ساقلاش قۇرۇلمىسىدىكى `schemaVersion` ۋە مودۇللۇق `StateStore` ئارقىلىق كېيىنكى نەشرلەردە كۆپ سىلايد توپلىمى، Side Panel كۆرۈنۈشى ۋە قوشۇمچە قېلىپلارنى كونا سانلىق مەلۇماتنى بۇزماستىن بىۋاسىتە قوشقىلى بولىدۇ.
