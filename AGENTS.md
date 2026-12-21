# Instructions for AI coding agents

Niu Stats (https://niustats.com) charts battery range statistics for Niu electric scooters, using the Niu cloud API reverse engineered from the Niu mobile app. How it works for users and how the statistics are computed: [README.md](README.md).

This repository is public and linked from the site.

## Rules

- **`public/` is served exactly as it is,** with no build step, so that what runs in the browser can be read in the repository.
- **Text that search engines should read stays in the HTML.** Scripts add only the charts and the data.
- **`public/vendor/` is never edited by hand:** it holds copies of the npm packages pinned in `package.json`, made by `npm run vendor`.
- **`track.php` accepts only a page number, a serial number and a token of the expected characters,** because they go into the request to Niu, and sends back only the trip fields the site uses.
- **The Content Security Policy lets the pages load everything only from this site, and connect only to this site and the Niu API,** because the sign-in page takes the Niu password.
- **No consent banner,** because nothing needs consent: a page sets no cookies and contacts no server other than this site, except Niu when the visitor signs in. Libraries, styles and fonts are served from the site. A new cookie, storage key or external service goes into `privacy.html`, with a new date. A new external service also goes into the Content Security Policy in `.htaccess`, and into its test in `tests/php/htaccess.test.js`.
- **Caching:** pages for 15 minutes, because the host sends HTML without `Last-Modified` or `ETag`, so `no-cache` would download the whole page on every visit. Every other file `no-cache`, because file names carry no version.

## Pitfalls

- **`track.php` cannot be replaced by a direct request from the browser:** with a valid token, the `v3` and `v2` trip lists answer such a request with HTTP 500, although Niu allows any origin. Niu expects the mobile app's `User-Agent`, which a web page cannot set.
- **Do not tune the faulty-trip limits by feel:** changing the extra points by just 1 skews the range up or down. Change them only on the evidence of trip data.
- **`apple-touch-icon.png` is on white,** as iOS fills transparency with black. It and `favicon.ico` are renderings of `favicon.svg`.
- **`npm run serve` does not run PHP.** It sends the Content Security Policy from `.htaccess`, so the pages run under the same policy as on the host.

## Commands

```sh
npm ci
npx playwright install chromium   # once
npm test                          # test:unit, test:php (needs Docker), then test:e2e
npm run serve
```

## Tests

- **No test contacts a real server.** The Niu API is stubbed per test, and any other external request is aborted. A test must never send real credentials.
- **Trips in tests are synthetic.** Never commit another person's trips, or figures derived from them.
- **`track.php` runs on the PHP version of the host** (`PHP_VERSION` in `tests/php/php-version.js`), with short tags off and every error, warning and deprecation printed, so any of them breaks the JSON answer and fails the test. Before the host moves to a new PHP version, change `PHP_VERSION` and run `npm run test:php`.
- **Every test fails on an uncaught error in the page,** and on anything the Content Security Policy blocks.
- **`tests/e2e/__snapshots__/`** holds the monthly statistics computed from the example data. Update a snapshot (`npx playwright test --update-snapshots`) only for an intended change in the numbers, and explain the change in the commit message.

## Conventions

- **Language:** English everywhere in the repository: site, code, comments, tests, documentation, commit messages.
- **Documentation (fixed rule):** rules, their reasons, and what the code does not show (such as settings in service dashboards). Never a description of the current code or its history: that something is missing today is not a rule. No roadmaps, plans or `TODO` comments.
- **Code comments (fixed rule):** preferably none; only for a pitfall that is easy to miss without one, never to describe the current state or decisions.
- **Dependencies:** exact versions, released at least about two weeks earlier. GitHub Actions are pinned to commit SHAs, with the version in a comment.
- **Commits:**
  - imperative subject line, body explaining why;
  - every commit passes the tests;
  - a bug fix comes with its regression test in the same commit.
- **Git:** do not commit, push or create branches unless asked to.
- **Deployment:** a push to `main` runs the tests, then `.github/workflows/deploy.yml` publishes the contents of `public/`, exactly as they are, for the web host. Its publish job holds a key that can write to other sites, so it must never run code from this repository. The name of the target repository stays out of this public repository and its logs, in the `DEPLOY_REPOSITORY` secret.
