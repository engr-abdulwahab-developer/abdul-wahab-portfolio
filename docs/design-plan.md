# Design plan: Abdul Wahab portfolio

Line 1, kind: software (`data-type="software"`, `page-type` software, `site-kind` software). He is the "product": a developer whose real material is code, APIs, servers and agents, so this is a tech page and may carry the one 3D effect.

Line 2, the deal:

- palette `green-black-bone`, chosen over the first one because acid lime on near-black is a named AI default. Its near-black green ground and muted sage accent read as a dimmed terminal phosphor, which suits someone who ships backends and runs his own servers.
- type: Geist and Geist Mono.
- hero `product`, the 3D stack as the object.
- nav `nav-centre`, re-dealt from nav-cards because that one needs photographs.
- footer `footer-columns`, close `close-type`.
- rhythm `surface-pairs`, buttons `pill`, mark `initial`, ground `sand`, radius `sharp`.
- moments `line-carries-colour` (#devops) and `word-highlight` (#approach).
- the effect is the hero's WebGL object (lazy, poster first).

## Fact sheet (sources: `content-source/Abdul Wahab _ LinkedIn.pdf` = LI, the owner's brief = B)

| Field                      | Content                                                                                                                                                                                                                                                 | Source |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| What he is                 | Full-stack web and mobile app developer, DevOps engineer, agentic AI developer                                                                                                                                                                          | B      |
| Where                      | Karachi, Sindh, Pakistan                                                                                                                                                                                                                                | LI     |
| Now                        | Full Stack Engineer at The Techrics, Sep 2026 to now: MERN, Laravel and MySQL apps, secure REST APIs with RBAC, owns deployments (Ubuntu VPS, nginx, PM2, SMTP), leads a small team of frontend and backend developers as project manager and team lead | LI     |
| Before                     | Back End Developer at Binate Digital, Sep 2022 to Sep 2026: HRMS, ERP and CRM backends, JWT and Sanctum, microservices with AWS S3, Stripe, Socket.IO, Postman docs, RBAC, N+1 fixes                                                                    | LI     |
| Numbers                    | 4+ years; API response time cut by 60%; database load cut by 40%; responsiveness up 45%; 300+ students taught                                                                                                                                           | LI     |
| Teaching                   | Backend Development Instructor at Aptech Pakistan, Apr 2021 to Oct 2022                                                                                                                                                                                 | LI     |
| Internships                | CARTZ Link backend, Feb to Apr 2021; Zaaviyah Solutions frontend, May to Aug 2020                                                                                                                                                                       | LI     |
| Education                  | BE Computer Systems Engineering, Dawood University of Engineering and Technology, 2017 to 2020; 1st position for an ATM program in C++ at the DUET-ACM project exhibition                                                                               | LI     |
| Courses                    | AI For Everyone (Coursera, Apr 2019), Introduction to HTML5 (Coursera, Sep 2019)                                                                                                                                                                        | LI     |
| AI tools he uses           | GitHub Copilot, Replit Agent ("Connected apps: the products you use")                                                                                                                                                                                   | LI     |
| Recognition                | Certificate of Appreciation at The Techrics (his own post)                                                                                                                                                                                              | LI     |
| His words                  | "I write clean, maintainable code, keep learning, and use AI as a force multiplier rather than a shortcut."                                                                                                                                             | LI     |
| Extra skills stated by him | Tailwind CSS, Bootstrap, Git and GitHub, CI/CD, project management                                                                                                                                                                                      | B      |
| Contact                    | engr.abdulwahab.developer@gmail.com (approved for the site; LinkedIn shows engr.abdulwahab.cs@gmail.com), linkedin.com/in/engr-abdul-wahab-cs, github.com/engr-abdulwahab-developer (0 public repos on 2026-12-07)                                      | owner  |
| Projects                   | none listed; the two work entries below come from his LinkedIn roles only                                                                                                                                                                               | LI     |
| Limit, enemy               | none stated, so none written                                                                                                                                                                                                                            | —      |
| Not used                   | recommendations (2021, third-party names), followers, languages, CGPA, connected apps other than the AI tools                                                                                                                                           | —      |

## Voice card

```
Voice: technical-dry with proof (copy-registers.md 2); the specs and timeline use facts-only moves (register 1)
Pairs: exact, not cold; sure, not loud
Person: "I" for Abdul's work, "you" only for the person who writes to him; tools and dates by name
Sentences: mostly 8 to 18 words; one longer one a section where it explains a mechanism
Humour: none, apart from one dry line on the 404 page
House words: API, backend, deploy, React Native, agents; "Contact me" for the main action everywhere
Never: virtue words, "passionate", "solutions", invented figures, a strip of claims, a figure without its unit
```

## Tokens (frontend-design plan)

| Name           | Hex       | Role                                                                                                                        |
| -------------- | --------- | --------------------------------------------------------------------------------------------------------------------------- |
| Phosphor black | `#161c1a` | page ground (`--p-bg`)                                                                                                      |
| Rack green     | `#1f2725` | surface band, panels (`--p-surface`)                                                                                        |
| Bone           | `#e3e2da` | ink, headings (`--p-ink`)                                                                                                   |
| Lichen         | `#8e948d` | grey second sentences, meta (`--p-muted`)                                                                                   |
| Sage signal    | `#9fc7b8` | the one accent: primary buttons, the highlighted word, the moving line, comets in the 3D stack (`--p-accent`, `--p-action`) |

Type: Geist 500 for display with -0.035em tracking, and -0.045em at the hero size. Geist 400 for text. Geist Mono only inside code, terminal and agent mocks, never as page labels. Sentence case everywhere.

Layout: one 1280px `.wrap` on a 12-column grid, left-aligned headings, one section per screen at 1440x900.

```
HERO (product)                                  SPLIT SECTIONS (text 5 cols | visual 6 cols)
+--------------------------------------------+  +--------------------------------------------+
| A Abdul Wahab   words...    [Contact me]   |  | h2 (5)              | visual frame (6)     |
|                                            |  | grey paragraph      | fragment / diagram   |
| Full-stack web &      | lead 29 words      |  | .link               |                      |
| mobile app developer  | [Contact][View]    |  +--------------------------------------------+
|--------------------------------------------|  APP-FRAME (full-stack)
|        the stack, exploded (3D, poster)    |  | h2 (5)          | grey p + link (6)      |
|  client / API / data / ops / agents plates |  | [ routes window | controller code ]     |
+--------------------------------------------+  +--------------------------------------------+
```

Principles:

1. The stack is the one memorable thing: a WebGL object in the hero. Every other section stays quiet: flat grounds, one accent, no gradients.
2. Proof over adjectives: tools, companies, dates and the three LinkedIn figures, each in its sentence with its unit.
3. His work is shown as the screens he works in (routes, a controller, a deploy run, an agent run), never stock imagery.
4. The accent marks action and the one highlighted word only.
5. Calm after at most two visual sections, beats never neighbour, the back third is calm.

Review against the brief and the AI defaults:

- **Dark is the brief's ask** ("deep black, charcoal"). The risk was AI default 2 (near-black with acid green). The first dealt palette was exactly that, so the second was taken: green-black with a muted sage and bone ink. It reads as a terminal, not a neon template.
- **Template chrome avoided:** no all-caps eyebrows, no middle-dot meta strings, no mono labels on the page, no numbered markers except the real timeline.
- **"Glassmorphism where appropriate":** limited to one translucent hover label inside the 3D scene, with no frosted blur, because the taste system bans the glass look.
- **"3D-hover project cards" (owner's ask):** a tilt of 6° at most, fine pointer only. The taste checker may flag it. If it does, it is waived with his words, because the brief wins.

## Sections, home `/`

| #   | id                | One idea                                                                      | Picture (kind)                                        | Screens          | Beat                        |
| --- | ----------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------- | ---------------- | --------------------------- |
| 1   | hero (`main#top`) | Full-stack web & mobile app developer, with his name, role, company and years | 3D stack, poster first (effect)                       | 1                | effect                      |
| 2   | `about`           | Backend engineer now leading a team                                           | About card (education, prize, courses) on a lit panel | 1                | —                           |
| 3   | `expertise`       | Laravel, Node.js and React apps as one piece                                  | `app-frame`: routes window + controller code (object) | 1                | loop                        |
| 4   | `mobile`          | React Native apps on the same API                                             | diagram card, bowtie, real icons (diagram)            | 1                | pulses                      |
| 5   | `stack`           | The tools by area, 8 areas in one mosaic, no ratings                          | trays of real marks, named lists (icons)              | 1 (2 on a phone) | — calm                      |
| 6   | `devops`          | He deploys what he builds                                                     | `terminal-run` deploy (UI), `.ground-surface`         | 1                | moment: line-carries-colour |
| 7   | `agentic-ai`      | Agents with tool calls                                                        | AgentRun panel, GSAP loop (UI), `.ground-surface`     | 1                | loop                        |
| 8   | `approach`        | His own sentence on how he works                                              | type moment, picture-less (allowed once, statement)   | 1                | moment: word-highlight      |
| 9   | `experience`      | From intern to team lead: 5 roles                                             | career window drawn to scale, role tabs (UI)          | 1                | — calm                      |
| 10  | `projects`        | Two verified bodies of work, tilt cards (a list of two)                       | per-project renders of the same stack (object)        | 1                | — calm                      |
| 11  | `services`        | The 8 services of the brief                                                   | real icons per row, the project plan panel (UI)       | 1                | — calm                      |
| 12  | `contact`         | Form + email, LinkedIn, GitHub                                                | booking-form, picture-less (allowed once, form)       | 1                | — calm                      |
| —   | `footer.closing`  | close-type "Contact me" + footer-columns                                      | the big button                                        | 1                | —                           |

- **Nav:** Home, About, Expertise, Experience, Projects, Services, and the "Contact me" button.
- **Scroll-spy:** marks Expertise for sections 3 to 8.
- **Moments, effect and loops:** the beats sit at 1, 6 and 8 and never neighbour. Loops sit at 3, 4 and 7, each in its own section with a pause disc. Sections 9 to 12 stay calm.

## Other routes

- `/projects/`: a type switch (All, Web apps, Mobile apps), tool chips and a category select. Filter state lives in the URL, with a live count and an empty state that offers Clear filters. The 3D-hover cards link to the case studies.
- `/projects/<slug>/`: these sections, each omitted when it has no data:
  - title, facts and links
  - what it does and its features; his role, deployment, AI, results and recognition join this screen when the
    pair's copy fits one (about 900 characters), and otherwise follow the architecture on a screen of their own
  - architecture, with a diagram
  - gallery and lightbox
  - next project
  - the close
- `/privacy/`: what the contact form collects and where it goes.
- 404.

## Motion

| Layer         | What                                                                                                                       | Why                                  |
| ------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| Hero entrance | kit motion.js (`data-enter`), h1 by line, then the lead and buttons                                                        | the one orchestrated load moment     |
| Effect        | 3D stack: pointer tilt ±7°, comets along edges, dolly as the hero scrolls out; poster on touch, headless, reduced motion   | shows the stack he builds on         |
| Moments       | line-carries-colour into the surface band; word-highlight on his sentence                                                  | ground change and statement emphasis |
| Loops         | app-frame (ui.js), diagram pulses (diagram.js), AgentRun (GSAP), 2.5 to 4 s, pause disc, restart on hover, still on phones | each shows a process in motion       |
| Hover         | kit layer: lift 2px, zoom 1.03, button step and press; tilt on project cards (owner's ask)                                 | answers the pointer                  |
| UI state      | Motion for the menu sheet, filters, lightbox, form status                                                                  | shows what changed                   |

## Phones and tablets

The kit's screen rules hold at 390x844 (one screen holds 464 to 700px of content, two hold 1,268 to 1,544):

- **Hero.** The stage takes what the head leaves of the first screen (at least 240px), so the hero ends at the
  fold with the whole poster on it. The h1 sets in three lines at 40px (waived in the gate: the brief's own title).
- **Stack.** Two screens (`--hm: 2`). The kit's two columns stay; the one- and two-mark areas sit side by side,
  a wall of marks or a named list takes the row, its marks in one line. The areas' lines are cut on a phone.
- **Experience.** Under 1.5 screens: a tighter window over the open role, rows still 44px targets. The year lines
  give way and each bar sits on its company's line, so a long title never crosses the chart.
- **Projects.** A 21:9 cover and a 16px card padding keep the pair under 1.5 screens.
- **Code pane.** Under 480px wide the lines wrap softly and whole lines only are shown.
- **Contact.** Each link is its own 44px target, grown into the row's padding.

From 640 to 1279 a section keeps at least its screen and grows past it: a split's picture takes the height the
screen leaves (in place of its 5:4 box), and the featured pair stays two-up from 720px. Open on tablets (the kit's
tablet rhythm, outside the gate): `stack` and `services` run 1.4 screens at 768 and 820, `experience` and
`contact` 1.1 at 768.

## Checking it

- The kit's checks run in a CPU Chrome. On this machine the installed Chrome 158 stalls headless screenshots, so
  run them with Playwright's Chromium: `export CHROME_PATH=".../ms-playwright/chromium-1248/chrome-win64/chrome.exe"`
  before `consistency.mjs`, `check.mjs`, `perf.mjs` or `gate.mjs`.
- `npm run size` prints the bundle for the poster path and the live 3D path; `npm run lh` runs Lighthouse
  (mobile and desktop) on the home page, the projects page and one case study, reports in `qa/lighthouse/`.
- Waivers are in `.taste-skill/waivers.json`, each with its reason.
