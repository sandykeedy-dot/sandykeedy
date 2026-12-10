# The Villages We Choose

Sandra Keedy’s author website. This repository contains the approved design, final supplied copy, public artwork, and its build process.

## Updating the website

Edit the JSON files in `content/` for the homepage, synopsis, biography, guide and public settings. The excerpt is in `content/excerpt.html`. `scripts/render-selected.mjs` renders the pages; `assets/sandy-design.css` controls their appearance. Images and fonts are stored locally with the site. Vercel builds this repository with `npm run build`, publishing `dist/`.

Use Node.js 24. Run `npm run build` then `npm run dev` to preview locally on port 4174. Run `npm test` for form-handler checks.

## Launch settings

Contact and newsletter activation are independent of the search-indexing preview flag. To activate contact in Vercel Production, configure `ENABLE_CONTACT_FORM=true`, `ENABLE_NEWSLETTER_FORM=false`, `CONTACT_TO=sandykeedy@gmail.com`, a verified-domain `CONTACT_FROM`, `RESEND_API_KEY`, `TURNSTILE_SITE_KEY`, and `TURNSTILE_SECRET_KEY`. Set `ALLOWED_ORIGINS` to include both `https://sandrakeedy.com` and `https://www.sandrakeedy.com`; the defaults also retain the original book domain. Configure the Turnstile widget for the actual site hostnames. Redeploy after environment changes. The build rejects incomplete activation and never embeds provider credentials in browser assets.

When contact is disabled, the submit button is disabled and visitors are offered the confirmed email address. Newsletter forms are omitted until `ENABLE_NEWSLETTER_FORM=true` and the MailerLite API, group and double-opt-in settings are configured. Keep newsletter disabled until its own confirmation/unsubscribe flow is tested. The legacy `ENABLE_LIVE_FORMS` switch is supported only as a fallback when a per-form flag is absent.

`previewMode` in `content/site.json` controls indexing only. Amazon and Instagram links are confirmed. Do not treat a successful build or an accepted email API call as inbox-delivery proof: submit a labelled real enquiry, confirm provider delivery, ask the recipient to verify inbox receipt, and test Reply-To before closing the contact incident.

The mobile preview and copy guide are review aids. The static mobile screenshot lives in `output/playwright/sandy-index-390.png` and should be refreshed after significant design changes.

## Ownership

Repository and hosting are managed in the author’s own GitHub and Vercel accounts. No previous hosting-team link or credential is included.
