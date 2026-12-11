# 01 Product

## What it is

AI Library turns AI research papers into short animated films (about 2 to 4 minutes) and puts each film on a page with everything a careful reader needs underneath: the equations, every reported result with where it comes from, a clickable transcript, plain definitions of key terms and notes on where the paper contradicts itself.

The film carries the explanation. The page carries the evidence.

## Who it is for

- Engineers and students who want to understand a paper properly without reading 15 pages first.
- People who already read the paper and want the maths and numbers in one place.
- Anyone sharing a paper with a team, who needs a link to a specific moment ("Copy link to this moment").

## What a visitor can do in v1

1. Land on the home page and understand in one glance what the site is (wordmark, one-line tagline, a featured film playing muted).
2. Find a paper: search by title, author or year; filter by topic; browse the full list.
3. Watch a film with narration, captions, chapters, speed, theatre mode and full screen.
4. Jump from any transcript line or chapter to that moment, and copy a link to it.
5. Read the paper's equations, results table, figure notes, key terms and notes under the film.
6. Change a parameter where the film supports it (Dropout: drop probability) and see the film respond.
7. See which papers are "In the works" and request a new one on GitHub.
8. Follow new films by RSS.
9. Report an error on any paper page (opens a prefilled GitHub issue).

## What is out of scope for v1

- Accounts, comments, likes, bookmarks, progress tracking.
- Uploading papers or generating films on demand.
- Any server code or database. Everything is built ahead of time.
- Non-paper content (courses, tools, datasets). The name leaves room for it later.
- Translations.

## The two content states

| State | List and page show |
|---|---|
| Published | Film, chapters, controls, all detail tabs |
| In the works | Title, authors, year, one-line summary, "This explainer is being made" box with the request link; the screen shows a poster with the title instead of a film |

## Success signals worth tracking

- Page views per paper and top referrers (Cloudflare Web Analytics).
- Requests and upvotes on GitHub per week.
- Do not add any tracking that needs cookies or a consent banner.
