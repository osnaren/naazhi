# Release, 2027-01

<!-- cspell:words Porkbun GSAP Anek Tiro -->

**Status:** Review (point in time) · **Build:** `develop` at 80d924f · **Updated:** 2027-01

Checked by running the whole gate, reading the hosting project's settings, and looking up the domain. **The build is
healthy. The path from a green build to a live site that someone is watching does not exist yet.**

## Checks on this build

| Check                      | Result                                           |
| -------------------------- | ------------------------------------------------ |
| Formatting, lint, spelling | Pass                                             |
| Content and types          | Pass                                             |
| Unit tests                 | 333 pass in about 8 seconds                      |
| Production build           | Passes in about 30 seconds                       |
| Browser tests              | **14 of 231 fail.** See [web W5](web-2027-01.md) |
| Phone bundles              | Pass for Android and iOS                         |

## Findings

### R1 · Blocker · There is nowhere to go live yet

- **The domain is parked.** `naazhi.now` was registered on 31 December 2026 and points at the registrar. It needs DNS
  records for the hosting project.
- **There is no production deployment,** and `main` still holds the old calculator from 2023. Merging `develop` into `main`
  starts the first one.
- **Set `NEXT_PUBLIC_SITE_URL`** to `https://naazhi.now` for production before that build.
- **The plan has hard limits.** [Vercel Hobby](https://vercel.com/docs/plans/hobby) allows 100 GB and 1,000,000
  requests a month, for personal, non-commercial use. Past a limit, a feature usually stops for 30 days. Today's offline
  download reaches it at about 4,000 new visitors ([web W6](web-2027-01.md)). Fix that first. Adverts, sponsors or paid
  features need a paid plan or another host.

These are Naren's steps.

### R2 · High · Nothing runs the tests

In [pull request 5](https://github.com/osnaren/naazhi/pull/5): one workflow with `pnpm check`, then the browser tests in four parts. Still to do: require it on the branches,
and one browser test for each tool.

There is no `.github/workflows` folder, although the handover guide says there is. `pnpm check` runs everything except the
browser tests, which are the ones failing. The app in `apps/web` and the `ui` package have no unit tests at all.

- Add one workflow for pull requests: `pnpm check`, then the browser tests in four parallel parts.
- Require it on `develop` and `main`.
- Add one browser test for each tool that types a real birth date, reads the answer, and clears the field again. Those
  tests would have caught B1, B2, B4 and B7.

### R3 · High · No one would know it broke

[Pull request 5](https://github.com/osnaren/naazhi/pull/5) prepares the reports. They still have to be connected to the pages and named on the privacy page. Without
another service they only reach the hosting log, which the free plan keeps for [one hour](https://vercel.com/docs/logs/runtime).

No error is reported anywhere. A failed save, a crash or a bad offline install is silent. Send only the error's name, the
page and the release, never what the reader typed. An uptime check on the home page and a monthly look at usage
complete it. Any outside error service needs a line on the privacy page.

### R4 · High · The repository has no licence

It is public with no licence, so nobody may legally reuse it, and contributors have no terms, though `CONTRIBUTING.md`
invites them. Choose one: an open licence, or a clear "all rights reserved". Content and pictures can have their own.

### R5 · Medium · Undoing a release

Pages are static, so going back to the last deployment in the hosting dashboard is instant. Two things make it less
simple. The offline copy on phones moves only when a reader next opens the site, and saved records carry a version, so an
older release must still be able to read them. Write a short release guide: merge, check six pages in both
languages on a phone, watch errors for an hour, and how to go back.

### R6 · Medium · Versions of Node differ

`.nvmrc` says 24, `package.json` allows 22 and up, and the hosting project builds with 26. Time zone data comes with
Node, so a page built there could differ from a local one. Use one version everywhere.

### R7 · Medium · Previews are open to anyone

The handover guide says a preview needs a sign-in. Protection is off, so anyone with the address can open one. Turn
it on, or correct the guide.

### R8 · Low · Releases have no names

Every package is at version 0.0.0 and there is no changelog. Tag the launch, and note changes to calendar rules, because
readers will ask why a date moved.

## What a private repository changes

Naren is thinking of making the repository private. It protects the source from here on, and changes the following.

| What                     | After the change                                                                                                                                                       |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The calculations         | The app runs them in the reader's browser, so their built code can still be read there, whatever the repository is. Copies and forks made while it was public stay out |
| The old calculator       | GitHub Pages is unpublished on a free plan. It needs GitHub Pro, or a move to the hosting project, if it should stay up                                                |
| R4, the licence          | No open licence is needed. "All rights reserved" in the footer and the README is enough                                                                                |
| R2, the tests            | 2,000 free minutes a month instead of no limit, and no required checks or branch protection on a free plan                                                             |
| S5, GitHub's protections | Secret scanning is off for a private repository on a free plan. Dependency alerts stay                                                                                 |
| Previews and going live  | [The free hosting plan](https://vercel.com/docs/git#using-hobby-teams) deploys a private repository of a personal account when its owner wrote the commit              |
| CodeRabbit's reviews     | Free for open source only                                                                                                                                              |
| Corrections from readers | The sources page sends people to GitHub issues, which they could no longer open. Give an email address or a form instead                                               |
| `CONTRIBUTING.md`        | It invites contributors who could not see the code. Keep it as a guide for the team, or remove it                                                                      |

Before the switch, move the old calculator if it matters. Previews stay open to anyone until R7 is done.

## Licences of what is shipped

| What                          | Licence                                         | To do                                                                                                              |
| ----------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Libraries                     | MIT, Apache, ISC and BSD for nearly all         | Add a page or file with their notices. Only the astronomy engine has one today                                     |
| GSAP                          | Its own free licence                            | Fine for this site. Read [the terms](https://gsap.com/standard-license) again if Naazhi ever sells animation tools |
| Anek Tamil and Tiro Tamil     | Open Font License                               | Hosted with the site, so include the licence text                                                                  |
| Planet maps, kolams and sound | Made by code in this repository                 | Nothing                                                                                                            |
| Paintings                     | Made in an image generator from written prompts | Keep a note of the tool and date. Say on the sources page that they are generated                                  |
| Matching and naming tables    | Taken from named sites and a 1917 book          | Facts are free to use, but the sites' credits must return ([web W5](web-2027-01.md))                               |

## Launch checklist

- [ ] The eleven blockers are closed, and the browser tests are green
- [ ] Someone has used every tool on a real Android phone and an iPhone, in Tamil
- [ ] A native reader has passed the Tamil text
- [ ] The privacy page matches what the site does
- [ ] The first visit downloads under 1 MB for offline use
- [ ] Errors and uptime are reported to someone
- [ ] Domain, production address and hosting plan are set
- [ ] The release guide is written, and going back has been tried once
