# AGENTS.md

Guide for code agents working on this repo: the source of the blog of Youssef El Jaoujat, published with **GitHub Pages** at https://eljoujat.github.io/.

## Overview

- Static site built with **Astro** (migrated from Jekyll). Markdown content collection, no client framework.
- Deploy: push to `master` → `.github/workflows/deploy.yml` runs `astro check` + `astro build` and publishes `dist/` via **GitHub Pages (source = "GitHub Actions")**. PRs only build.
- The repo also hosts **podcast RSS feeds** (Said Kamli, Farid Ansari) and **Eclipse p2 update sites**. The feeds are consumed via `raw.githubusercontent.com/.../master/...`, so **the `master` branch is production** and `about/podcasts/` must stay where it is.
- Content language: mix of EN and FR (posts), AR (podcasts).

## Structure

| Path | Role |
|---|---|
| `astro.config.mjs` | Astro config (site URL, sitemap, Jekyll-compat integrations) |
| `tools/astro-copy-static.mjs` | Integrations: copy `about/podcasts`, `updates*`, `labs` into `dist/`; flatten `slug.html/index.html` → `slug.html` |
| `src/content/posts/` | Posts `YYYY-MM-DD-slug.md` → URL `/YYYY/MM/DD/slug.html` (same as Jekyll). Front matter: `title`, `seo_title` (optional full `<title>`, <= 60 chars), `description` (<= 160), `og_image_url` (optional, 1200x630; default `public/images/og-default.png`), `lang` (EN/FR), `draft`. Social card sources: `tools/og-*.html` (screenshot with headless Chrome) |
| `src/content.config.ts` | Posts schema (validated at build) |
| `src/layouts/` | `Base.astro` (head, GTM, feeds, nav), `Post.astro`, `Page.astro` (md pages) |
| `src/pages/` | `index.astro` (home, `FEATURED_URL`), `about/`, `contact/`, `archive/`, `projects/`, post route, `atom.xml.ts` |
| `public/` | Served as-is: `images/`, `favicons/`, `stylesheets/` (`editorial.css`, `ye-*` classes), `podcast/index.html` (standalone page), `404.html`, `robots.txt` |
| `about/podcasts/` | Podcast feeds + manifests (**not moved**, copied to `dist/` at build) |
| `updates/`, `updates_thycho/`, `labs/` | Eclipse p2 repos / archives. **Do not edit by hand** (copied to `dist/` at build) |
| `tools/`, `tests/` | Python podcast scripts + unit tests |

## Commands

Local site (Node >= 20.19):

```bash
npm install
npm run dev        # http://localhost:4321 with hot reload
npm run preview    # production build + serve dist/ (closest to GitHub Pages)
npm run build      # output in dist/ (git-ignored)
npm run check      # astro check (types + content schema)
```

Note: `about/podcasts`, `updates*`, `labs` are only present in `dist/` (build/preview), not in `npm run dev`.

Podcast tools (Python 3):

```bash
bash tools/setup_podcast_env.sh
python3 -m unittest discover -s tests -v
python3 tools/podcast_validate.py about/podcasts/saidkamlifeed.xml   # [--check-remote]
python3 tools/podcast_validate.py about/podcasts/ansarifeed.xml
python3 tools/podcast_publish.py "<YOUTUBE_URL>" --podcast saidkamli --dry-run
```

`podcast_publish.py` options: `--podcast {saidkamli|ansari}`, `--dry-run`, `--no-git`, `--no-push`, `--config`, `--work-dir`. A real run needs `yt-dlp`, `ffmpeg/ffprobe`, and `ia`. It uploads audio to archive.org, updates feed XML + manifest, **then commits and pushes to `master`**.

## Podcasts

- Config: `tools/podcast_config.yaml` (keys `saidkamli`, `ansari`: feed_path, manifest_path, archive.org metadata, git branch/prefix).
- Feeds: `about/podcasts/saidkamlifeed.xml`, `ansarifeed.xml`; manifests `publish_manifest*.json` (idempotence/tracking). `saidkamlifeed.rss` is a legacy file.
- CI: `.github/workflows/validate-podcast-feed.yml` runs the unit tests and validates both feeds on any change to the feeds, `tools/` or `tests/`.
- Feeds are large (70–115 KB) and contain Arabic text: edit with targeted modifications, preserve UTF-8 and the XML namespaces (itunes, dc, atom, content, anchor). Always revalidate with `podcast_validate.py` after a change.
- Prefer the script to hand-editing the feeds.

## Conventions

- **New post**: `src/content/posts/YYYY-MM-DD-slug.md` with front matter `title`, `description`, `og_image_url`, `lang`; images in `public/images/`. No `_data` table anymore.
- Styling: use the `ye-*` classes in `public/stylesheets/editorial.css`.
- Analytics: the **Google tag `G-KBZ9P98CRY`** (GA4, managed in GA Admin > Data streams) is loaded directly in the `<head>` (no GTM container anymore). Custom events live in `src/scripts/analytics.ts` (`contact_click`, `topic_click`, `article_read`); `content_group`/`post_lang` are set in `Base.astro`; `error_404` in `public/404.html`. Visit any page with `?internal=1` once to exclude your own browser (needs the GA4 "Internal Traffic" data filter to be Active).
- Every page must include canonical link, the analytics snippets and feed links via `src/layouts/Base.astro`; `public/podcast/index.html` and `public/404.html` are standalone (own `<head>`) and must be kept consistent by hand.
- Commits: conventional-commit format (`feat|fix|docs|chore: ...`); podcast commits stay `podcast: publish ...`.
- `.gitignore` excludes `node_modules/`, `dist/`, `.astro/`, `.venv-podcast/`, `__pycache__/`, `src/GeneralPreferencePage.java`, `tests/test_podcast_tools.py` (**note**: the latter is ignored yet CI depends on it; use `git add -f` if modified).
- Dependabot: weekly npm + monthly GitHub Actions (major versions ignored for npm).

## Pitfalls / Warnings

- Never commit secrets (archive.org config lives in `~/.config/internetarchive/ia.ini`).
- Don't rename/move feed files: their public URLs are registered with podcast apps.
- Changing a post's filename (date/slug) breaks its URL and `FEATURED_URL` in `src/pages/index.astro`.
- Run `npm run check && npm run build` before pushing site changes; unit tests + validation before pushing feed changes.
- `updates/` and `updates_thycho/` are consumed by Eclipse: any partial modification corrupts the installation.
- GitHub repo setting required once: Settings → Pages → Source = **GitHub Actions**.
