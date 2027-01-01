# Security and privacy, 2027-01

<!-- cspell:words Jathagam minimatch nosniff DPDP -->

**Status:** Review (point in time) · **Build:** `develop` at 80d924f · **Updated:** 2027-01

Checked by reading every place that stores or sends data, looking at the headers of the production build, scanning the code
and its history for keys, and auditing 1,205 dependencies. **Security is in good shape because there is so little to
attack: no accounts, no server data, no keys. Privacy has one broken promise, and it is a blocker.**

## What is good

- **Birth details stay on the device.** Nothing the app sends carries a name, date or time, and the name links it makes
  today keep them in the part of the address that is never sent. Older links are the exception: they carry the name in the
  query, so opening one does send it (S7).
- **Saved records are well encrypted.** AES-256-GCM, a fresh key for each save that the page cannot read back out, and a
  check that one record cannot be swapped for another.
- **No keys or passwords** in the code or in any commit, for seven common kinds of secret.
- **Sensible headers:** the site cannot be framed, file types are not guessed, and camera, microphone and location are off.
- **Page content cannot inject script.** Raw HTML is used in two places, and both are escaped.
- **The internal portrait page** answers 404 in production.

## Findings

### S1 · Blocker · Saved names are not encrypted

Proven. The list of saved charts sits in plain text in the browser under `naazhi.vault.index.v1`: each label and city,
where the default label is the birth date and city. The page says "Encrypted with AES-256-GCM", and the privacy page
says the same.

The list also keeps 12 entries at most. When a 13th is saved, the oldest drops off the list, but its encrypted record stays
with no way to see or delete it.

- Put the label and city inside the encrypted record.
- At the limit, ask the reader to remove one. Never drop one quietly.
- Add "Delete everything saved here". Today there is no such button.

This is hidden while [saving is broken](web-2027-01.md), so fix both together.

### S2 · High · The privacy page is not complete

- **It leaves out analytics.** The site loads Vercel Web Analytics, which counts visits without cookies. The code drops
  numerology pages, yet it still reports the address of other tool pages, such as Jathagam. Name it, and say what it
  sees. Consider leaving out the birth tools too. Counting is switched off in the hosting project today, so each page
  also asks for a script that is not there.
- **It speaks of a phone app** that does not exist, and describes how that app stores data.
- **It has no contact** and no word on how to delete what is saved.

India's data protection law and the app stores have their own rules on notices and children's data. Anyone
who will charge money or add accounts should get proper legal advice first. This review is not that.

### S3 · Medium · A saved chart is easy to lose

Clearing browser data, or a browser short of space, deletes saved charts for good. Say so beside the save button, ask
the browser to keep the storage, and offer an export.

### S4 · Medium · Nothing limits which scripts can run

The content policy covers framing, plug-ins and forms. It has no `script-src` or `connect-src`. With no user
content and no known hole, the risk is low. A `connect-src 'self'` rule is cheap and would enforce the promise that nothing is
sent elsewhere. Test it against analytics first.

### S5 · Medium · GitHub's free protections are off

The repository is public, and secret scanning, push protection and Dependabot's security updates are all disabled. `main`
has no branch protection, and squash merging is allowed although the rule here is merge commits only. All are free
switches in the repository's settings.

### S6 · Low · One known weakness, in a build tool

`pnpm audit` lists six advisories, four moderate and two low. All are in `minimatch` 11.0.10, used by Expo's build tool and
never shipped. `pnpm-workspace.yaml` pins that version. [Pull request 5](https://github.com/osnaren/naazhi/pull/5) moves the pin to 11.0.25, which leaves one moderate
advisory in the lint tools.

### S7 · Low · Small things

- The `X-Powered-By: Next.js` header is on. Set `poweredByHeader: false`.
- There is no `SECURITY.md` to tell someone how to report a problem privately.
- Older name links with details in the address still open. They can appear in server logs, so stop accepting them after a few months.
