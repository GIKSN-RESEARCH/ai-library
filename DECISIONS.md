# Decisions

Newest decisions win. When something here changes, add the date and keep the old line struck through so the history stays readable.

## Settled

| Area | Decision |
|---|---|
| Name | AI Library. Papers come first; other AI material is added once the library reaches a size worth expanding. |
| Owner | A GIKSN Research project. Footer and utility row say so and link to www.giksn.com. |
| Accent | `#0B0B0C`. The site is monochrome; the accent is the ink colour. Blue was dropped. |
| Type | Geist (UI and films), Geist Mono (codes and data labels). Self-hosted. |
| Layout | Landing page borrows the giksn.com layout: utility row, centred wordmark masthead, topic tabs, three-column front page, list with sidebar, closing two-column call to action, four-column footer. |
| Paper page | Paper list on the left, film screen in the centre, chapters and controls on the right, details in tabs under the screen. |
| Explainers | Animated films with a recorded narration track, YouTube-style controls (captions, settings, theatre, full screen), not scroll-driven pages and not written articles. |
| One template | Every paper uses the same page layout and the same film system. No per-paper page designs. |
| Film engine | Remotion. One composition source per paper plays in the browser with `@remotion/player` and can render to MP4 from the same source. |
| Depth | Films and pages cover the paper's real equations, figures and results, not just the idea. |
| Backend | None. Static site. Papers are added by the team; nobody uploads anything. |
| GitHub repository | 2026-12-11. [GIKSN-RESEARCH/ai-library](https://github.com/GIKSN-RESEARCH/ai-library) is the public repository for source code, paper requests and corrections. The default branch is `main`. |
| Requests | GitHub Discussions, one category for paper requests. Upvotes decide what gets made first. |
| Hosting | Cloudflare Pages. Cloudflare Web Analytics (cookieless, so no consent banner). |
| Canonical domain | 2026-12-12. The GIKSN Research paper library will launch at `https://ailibrary.si` on Cloudflare Pages. Keep the monochrome design. |
| Build tooling | Codex or Claude Code on subscriptions, not API keys. Nothing in the pipeline may require a paid API key to build or deploy the site. |
| Narration | Generated with Google AI Studio text to speech (or a similar tool) from the script, then committed as audio files. |
| Styling approach | Plain CSS and tokens. No Tailwind or component libraries (they pull the look towards generic templates). |

## Open (defaults are what the build plan uses until you change them)

| Question | Options | Default in the build plan |
|---|---|---|
| ~~Name collision with ailibrary.si~~ | ~~AI Library is also the live site at ailibrary.si (workflows, components, agents), which uses purple and Bricolage Grotesque. (a) This research site becomes a section of that brand and takes its tokens. (b) It stays a separate GIKSN Research property with the monochrome system here. (c) Rename this site.~~ | ~~(b), monochrome, under GIKSN~~ |
| ~~Domain~~ | ~~(a) `library.giksn.com` on Cloudflare Pages, a CNAME and done. (b) `giksn.com/library`, which needs a proxy or rewrite on the giksn.com host. (c) A separate domain.~~ | ~~(a)~~ |
| Dark mode | (a) Follow the system setting everywhere, no toggle. (b) Light only. (c) System by default plus a toggle. The paper prototype already has dark tokens; the landing prototype is light only. | (a) |
| ~~GitHub repository~~ | ~~Which org and repo hold the code and the request discussions~~ | ~~Placeholder `GITHUB_REPO` in `apps/web/site.config.ts`~~ |
| Topics | The seven in `content/topics.json` (Training, Transformers, Efficiency, Fine-tuning, Reasoning, Vision, Generative) | As listed |
| Most requested list | (a) Link out to Discussions only. (b) Fetch the top requests at build time with a read-only GitHub token and show them on the landing page. | (b), failing soft to (a) when no token is set |
| Background music in films | (a) None, narration only. (b) Quiet licensed music under narration. | (a) |

## Things to keep an eye on

- **Remotion licence.** Free for individuals and organisations of up to 3 people. From Remotion 5.0, founders and contractors count towards that headcount. If GIKSN Research grows to 4 or more, a Remotion Company Licence is needed. Pass `acknowledgeRemotionLicense` on the Player only while the free licence applies.
- **Paper reuse.** See `docs/08-content-policy.md`. It is a practical policy, not legal advice; get advice before reproducing figures from papers that are not under an open licence.
