<div align="center">
  <img src="folio-mark.svg" alt="Folio mark" width="52" />
  <h1>Folio — Certificate Studio</h1>
  <p><strong>Certificates worth keeping.</strong></p>
  <p>A responsive, browser-based design studio for personalized certificates, from a single recipient to an entire class.</p>
  <p><a href="https://kazo-folio-studio.vercel.app/#studio"><strong>Open the live studio ↗</strong></a> · <a href="https://kazo-folio-studio.vercel.app/#templates">Browse the collection</a></p>
</div>

## Highlight reel

[![Folio animated highlight reel: the landing page, certificate gallery and live editor](https://raw.githubusercontent.com/kazo-ai/kazo-portfolio/84105c6b3f425b20de136b0d873b334148f39bde/docs/reels/folio-highlight.gif)](https://kazo-folio-studio.vercel.app/)

*10.5-second loop of the deployed studio with example certificate details.* [Explore the live studio ↗](https://kazo-folio-studio.vercel.app/#studio)

### Example exported certificate

![An exported Laurel certificate with fictional example data](docs/laurel-sample.png)

*Example output from the live Folio studio, using fictional recipient and issuer details.*

## What you can do

| Feature | Description |
| --- | --- |
| 8 original templates | Academic, professional and creative layouts, with a filterable gallery. |
| Live editor | Personalize title, recipient, achievement, issuer, date, reference and message. |
| Custom branding | Choose an accent color, upload a logo and signature, and enter signatory details. |
| High-resolution downloads | Export PNG images or print-sized PDF files in A4 landscape, A4 portrait or US Letter landscape. |
| Batch generation | Import or paste a CSV with up to 100 recipients, then generate a single multi-page PDF. |
| Local drafts | Restore the current certificate on the same browser; reset it when finished. |
| Responsive UX | Interactive previews, animated template transitions, editor zoom and reduced-motion styling. |

## The collection

| Template | Category | Direction |
| --- | --- | --- |
| Laurel | Academic | Heritage formal |
| Ivory | Professional | Quiet editorial |
| Meridian | Professional | Modern structured |
| Atelier | Creative | Contemporary warm |
| Verdant | Academic | Botanical classic |
| Noir | Professional | Evening distinction |
| Prism | Creative | Fresh and expressive |
| Ledger | Academic | Institutional classic |

## Quick start

No package installation, account, database or API key is required.

```bash
git clone https://github.com/kazo-ai/folio-certificate-studio.git
cd folio-certificate-studio
python3 -m http.server 8000
```

Open <http://localhost:8000/>. Use a modern browser with Canvas support. The same static files can be hosted on Vercel or another static hosting service without a build step.

## Generate a batch

Open the studio, customize a template and expand **Batch certificates**. The editor offers a downloadable CSV example. A minimal file looks like this (fictional data):

```csv
recipient,achievement,issuer,date,reference
Alex Morgan,Creative Computing,Studio Academy,2026-12-31,FOL-DEMO-001
Sam Rivera,Creative Computing,Studio Academy,2026-12-31,FOL-DEMO-002
```

Review the recipient count, correct any validation errors and download the combined PDF. Batch rendering happens on-device; large batches can take longer on mobile.

## Inside the project

```text
index.html       Landing page, template gallery and studio editor
folio.css        Responsive visual system and motion
folio-engine.js  Canvas typesetting, template geometry, CSV and PDF engine
folio-app.js     Editor state, previews, local drafts and export controls
folio-mark.svg   Original Folio brand mark
docs/            Sample certificate export
```

**Stack:** HTML5 · CSS · Vanilla JavaScript · Canvas 2D · Web Storage · Blob downloads. Fonts load from Google Fonts with local fallbacks. The engine renders the preview and export from the same template data; A4 landscape exports at 3508 × 2480 pixels.

## Privacy and scope

Certificate details, custom images and export generation stay in the browser. Local drafts are saved on the device, not in a cloud account. A reference number is a label, **not** a cryptographically verified credential or proof of authenticity. The public repository contains the complete current standalone generator, not the earlier server-backed verification project or its private configuration and history.

---
Built by [Aindrayan Mitra (Kazo)](https://github.com/kazo-ai).
