# BNX Console Shop (ALPHA Build V.3.0.0)

**Release:** BNX Console Shop (ALPHA Build V.3.0.0)

A responsive, standalone mock-up storefront for custom and modded Xbox 360 consoles.

## Run locally

```bash
python3 -m http.server 4173
```

Open `http://127.0.0.1:4173`.

Public listings are loaded from `data/listings.json`. To publish a listing change, edit that file in the GitHub repository and commit the change; GitHub Pages will redeploy the updated site. Photos referenced by listings should be committed inside the repository, for example under `images/consoles/`.

The optional **Shop Settings** tools remain local-only browser tools for previewing changes. They do not write back to GitHub and are not the publishing source.
