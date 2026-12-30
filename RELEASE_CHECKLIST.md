# VisitGofa release checklist

How a change goes from staging to the live site, and how to check the live site afterwards. Every step marked **nati** waits for nati's own yes for that release. See [AGENTS.md](AGENTS.md) for the standing rules.

While the site is private, three things never change in a release: the Vercel login stays on, search engines stay out (noindex and `Disallow: /`), and no domain is added. Changing any of them is its own decision, not part of a release.

## 1. Before the release

- [ ] Every PR in the release is merged into `dot/staging-baseline`, each with nati's yes.
- [ ] All five checks pass on the staging commit you're releasing: the four jobs in [the quality workflow](.github/workflows/quality.yml), plus the Vercel preview.
- [ ] The PRs' descriptions are read for anything a person still has to check. New Amharic text is in `src/data/amharic-linguistic-review.ts`. It ships marked for review; it isn't held back.
- [ ] No page in the release uses an unsourced fact, a story marked `hiddenUntilConfirmed`, a sample business shown as real, or a photo outside the credited Tourism Department sets.
- [ ] Page weight in the performance check stays under 500 KB per page in both languages, and under 150 KB of JavaScript.
- [ ] Note what's live now, so you can go back to it: the current production deployment id and the `main` commit, from the Vercel dashboard or `git log origin/main -1`.

## 2. The release (nati)

1. Make a branch named `release/<date>` from the staging commit, and open a PR from it to `main`. List the PRs it carries.
2. Wait for all five checks on the release PR.
3. **nati** says yes to this release. Merge the release PR. Vercel builds `main` and makes it the production deployment.
4. In Vercel, confirm the new production deployment is **Ready** and built from the release's merge commit.

## 3. After the release

Run the post-deploy check from a clone of the repository. It only reads pages, and it changes nothing.

```bash
node scripts/release/post-deploy-check.mjs https://visitgofa-tau.vercel.app
```

Without credentials, it checks that every key page in English and Amharic is behind the Vercel login. That covers the homepage, a place page, Things to do, Gofa by area, Plan, Month by month, Travel with care, My trip sheet, Gofa in pictures, Culture and heritage, News, About, Contact and search, plus `robots.txt`, `sitemap.xml`, `llms.txt` and the trip sheet's offline file. It fails if any of them opens without signing in.

To check the pages themselves, set Vercel's **Protection Bypass for Automation** secret in your own shell first. It's under Settings, Deployment Protection, and only nati can see or make it. The script reads it from the environment and sends it only to the URL you give. It never prints it. Never paste it into the repository, a PR, an issue or a chat.

```bash
read -rs VERCEL_AUTOMATION_BYPASS_SECRET && export VERCEL_AUTOMATION_BYPASS_SECRET
node scripts/release/post-deploy-check.mjs https://visitgofa-tau.vercel.app
unset VERCEL_AUTOMATION_BYPASS_SECRET
```

With the secret, it also checks that each page answers 200 in its own language with a main heading, and that each still says `noindex`. It checks that `robots.txt` still says `Disallow: /`, that the sitemap lists no pages, that `llms.txt` is not served yet, and that the offline trip sheet file is there.

Without the secret, open these in a browser signed in to Vercel instead, in English (`/en`) and Amharic (`/am`):

- [ ] Homepage, one place page, Gofa by area, Month by month, My trip sheet and search: each opens in the right language
- [ ] View the page source of one page: it has `<meta name="robots" content="noindex`
- [ ] `/robots.txt` says `Disallow: /`
- [ ] In a private window that isn't signed in, the site asks for the Vercel login

Then:

- [ ] Write the release in `PROGRESS.md` and in the task: what went live, the deployment id, and that the login and noindex are still on.
- [ ] If a check fails, say so straight away. Going back to the previous production deployment in Vercel (Instant Rollback) also waits for **nati**'s yes.

The same script runs in CI against a local production build, with `--no-login` (`scripts/ci/production-http.cjs`). Its own tests run in the static job (`scripts/ci/post-deploy-check.test.mjs`).
