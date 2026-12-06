# GitHub Pages usage

Stepwise is published as a static website on GitHub Pages. Its limits and rules, read on 2026-10-31 in the [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits):

| Limit | Value | Stepwise |
|---|---|---|
| Published site | 1 GB at most | A few megabytes: the interface, the WebAssembly module, the SVG elements, the levels and the manual. |
| Source repository | 1 GB recommended | Far below. |
| Bandwidth | Soft limit of 100 GB per month | A visit loads about 2 MB the first time, then the browser cache: about 50,000 first visits a month. A whole school would stay far below. |
| Builds | Soft limit of 10 per hour | Doesn't apply to a website published by a custom GitHub Actions workflow, which Stepwise uses. |
| Deployment | Fails after 10 minutes | The build takes a minute or two. |

Rules:

- GitHub Pages is not a free host for an online business or a commercial service: Stepwise is free and educational, without payment.
- No sensitive data (passwords, payment): Stepwise has no account and sends nothing; the progress stays in the learner's browser.
- Over its limits, a site may stop being served or GitHub may suggest a CDN.

## Address

Stepwise is served at **`https://stepwise.sylent.tools/`** (decided by the owner on 2026-11-10, replacing `stepwise.sylent.art` chosen on 2026-10-31), a subdomain of a domain the owner already has, without buying one for Stepwise:

- The DNS of `sylent.tools` is held by Cloudflare. The owner added a `CNAME` record there on 2026-11-10: `stepwise` → `sylent-dev.github.io` (`aunimhsn.github.io` until the account was renamed `sylent-dev`), **DNS only** (the grey cloud): proxied by Cloudflare, it would hide the domain from GitHub, which could then not issue its HTTPS certificate.
- Once the record answers, the custom domain is set in **Settings › Pages** of the repository (done on 2026-11-10), then **Enforce HTTPS** once GitHub has issued the certificate. Set before the record exists, the default address would redirect to a domain that doesn't answer.
- The owner verifies `sylent.tools` in the GitHub account (**Settings › Pages › Add a domain**, a DNS `TXT` record), so that no one else can claim a subdomain pointing to GitHub without a repository behind it.
- Without a custom domain, the website is served at its default address, `https://sylent-dev.github.io/rust-ts-stepwise/`; with one, that address redirects to the domain.
- The website never hard-codes its path: the workflow `.github/workflows/deploy.yml` reads it from the settings of Pages (`actions/configure-pages`) and gives it to SvelteKit as `paths.base` (the variable `BASE_PATH` of `web/vite.config.ts`); it is empty at the root of a domain and `/rust-ts-stepwise` at the default address. The domain can change later without changing the code, but not without deploying again: the path is fixed when the website is built, so a website built for `/rust-ts-stepwise` doesn't find its pages at the root of a domain. After any change of the domain in **Settings › Pages**, run **Actions › Deploy › Run workflow**.

## Addresses without a page

- For an address that has no file, GitHub Pages serves the file `404.html` of the website (read on 2026-11-18 in [Creating a custom 404 page](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site): a file named `404.html` or `404.md` in the publishing source). That page describes a website published from a branch: it says nothing of one published by a workflow, as Stepwise, nor of the status of the answer.
- The build writes that file (the `fallback` of `adapter-static`, see [Technical choices](technical-choices.md)): the application starts there and shows its own message, *"This page doesn't exist"*.
- GitHub Pages does serve the `404.html` of a website published by a workflow, which its documentation doesn't say: checked on 2026-11-18, right after step 13d was deployed, `https://stepwise.sylent.tools/nope` and `https://stepwise.sylent.tools/levels/99` answer with the status 404 and the `404.html` of Stepwise (the page that holds its own messages), `/` and `/levels/1` with 200, and `/favicon.svg` is served as `image/svg+xml`.
- GitHub Pages serves a page beside a folder of the same name: checked on 2026-12-06, right after step 21h1 was deployed, the first time the website has both (`levels.html` and the folder `levels/`, without `levels/index.html`). `https://stepwise.sylent.tools/levels` answers with the status 200 and the very bytes of `levels.html`, not `404.html`; `/levels/1` with 200; `/levels/` with 404, as `/sandbox/` already did. Played in a headless browser: **Play** leads to `/levels`, a reload there keeps the home screen, and the logo leads back to `/`. Should a later step need `/levels/` too, `trailingSlash = 'always'` in `web/src/routes/levels/+page.ts` would write `levels/index.html`.

## Publishing

- Every push to `main` (each merged pull request) runs `.github/workflows/deploy.yml`: it builds `web/` with the address above and publishes `web/build` to Pages. It can also be run by hand (**Actions › Deploy › Run workflow**). A pull request that changes this workflow or `.github/actions/` runs its build alone, without publishing.
- Only `main` can deploy: the environment `github-pages`, created when Pages was set to **GitHub Actions** on 2026-11-10, allows that branch alone.
- `main` is protected by the ruleset `main` (created on 2026-11-10): a pull request is required (no approval, the owner works alone; squash merging only), with the check `CI`, the last job of `.github/workflows/ci.yml`; no force push, no deletion; no one bypasses it, not even an administrator. The branch doesn't have to be up to date with `main` before merging, to avoid needless rebases.

## Risks accepted by the owner

- On 2026-10-31: a class or a school visiting at once could, in theory, reach the soft bandwidth limit: unlikely at the sizes above. If it happens, the same static files can move to another host (Cloudflare Pages, Netlify) without changing the code.
- On 2026-11-10: if Stepwise grows and gets a domain of its own, the old address will redirect to it; the links follow, but not the progress, which the browser keeps per address: the learners would start again, unless the export of the progress of the [backlog](backlog.md) exists by then.
