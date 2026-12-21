# HillTOP Platform (v1)

Private repository for the HillTOP platform prototype.

- `src/` — source: `shell.html`, `app.js`, `data.js`
- `HillTOP_Platform_v1.html` — the built single-file app (open in a browser)
- `local/` — optional local launcher. See `local/READ ME FIRST.txt`.
  Double-click `Start HillTOP (Mac).command` or `Start HillTOP (Windows).bat`, then open http://localhost:8080.

Note: the Google OAuth Client ID is built into the app. It is a public identifier, not a secret.
Confidential source documents (RFP PDFs, Drive exports) are intentionally not included.

Sign-in is turned off (open access, Dec 21 2026). To turn it back on, set `OPEN_ACCESS = false` at the top of `src/app.js` and rebuild
(the built file is `shell.html` with `data.js` and `app.js` pasted into its two script tags).
