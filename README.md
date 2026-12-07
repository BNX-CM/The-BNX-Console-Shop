# BNX Console Shop (ALPHA Build V.3.0.0)

**Release:** BNX Console Shop (ALPHA Build V.3.0.0)

A responsive, standalone mock-up storefront for custom and modded Xbox 360 consoles.

## Run locally

```bash
python3 -m http.server 4173
```

Open `http://127.0.0.1:4173`.

`index.html` is the customer-facing storefront without shop-management or appearance-customization controls. For local administration, open `http://127.0.0.1:4173/admin.html`; it uses `admin.js` to keep the full set of tools available.

Public listings are loaded from `data/listings.json`. To publish a listing change, edit that file in the GitHub repository and commit the change; GitHub Pages will redeploy the updated site. Photos referenced by listings should be committed inside the repository, for example under `images/consoles/`.

Changes made with **Shop Settings** are saved in that browser only. They do not write back to GitHub and are not the publishing source.

Appearance settings from **Appearance settings** are shared by the admin and customer-facing pages in the same browser. Open tabs update when their saved colour scheme or theme changes.
