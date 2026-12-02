# Hanwen Liu's homepage

A static site: no build step and no dependencies. Push this folder to GitHub Pages and it is live.

The layout follows the [PRISM](https://github.com/xyjoey/PRISM) template (MIT): photo, links and a page index on the left,
content on the right. A separate Off duty page holds hobbies and photos, and a small mascot lives in her nest, a soft
pet bed under the page index.

## Files

```
index.html              Home: About / News / Publications / Experience / Education / Service
offduty.html            Off duty: four hobby stickers and a photo wall
404.html                Shown by GitHub Pages for an address that does not exist
favicon.svg             Site icon (a small whale drawn for this site); favicon.ico and apple-touch-icon.png are the
                        same drawing for older Safari and the iPhone home screen
sitemap.xml, robots.txt For search engines: the two pages of the site
assets/css/site.css     Styles shared by all pages (colours, type, dark mode)
assets/css/offduty.css  Styles and sticker animations for the Off duty page
assets/js/site.js       Theme switch, phone menu, index highlighting, e-mail tip, BibTeX, enlarged figures
assets/js/pet.js        The mascot (her lines are in LINES at the top of the file)
assets/js/offduty.js    Sticker interactions, photo filter
assets/img/             Profile photo
assets/pubs/            One figure per paper (xxx.webp is the large image, xxx-thumb.webp the small one in the list)
assets/photos/          Photos for the Off duty page go here
assets/icons/           The link icons as shipped by Font Awesome Free, with their licence
assets/logos/           Institution logos for the Experience and Education cards (sources in its README.md)
assets/fonts/           Fonts (SIL OFL; see assets/fonts/README.md)
assets/pet/             The mascot's clips, the pictures of her bed, and the credits (CREDITS.md)
tools/                  Style notes (STYLE.md) and the script that prepares the mascot's clips (not needed to run the site)
LICENSE-PRISM.txt       Licence of the PRISM template, which the layout follows (MIT)
.nojekyll               Tells GitHub Pages to publish the files as they are
.gitignore              Keeps .DS_Store, a CV and similar files out of the repository
```

## Editing

All text of the home page is in `index.html`, section by section.

- **News**: add a line at the top of `<ul class="news">`. Put the venue in `<strong>` and the paper's short name in a
  link to its card (`title` is the tooltip with the full title); the link is shown in italics, underlined:

  ```html
  <li><span class="news__date">[01/2027]</span><p>One paper accepted to <strong class="nw">ICLR 2027</strong>: <a class="nw" href="#paper-id" title="Full title of the paper">PaperName</a>.</p></li>
  ```
- **Short names of the two earliest papers**: the papers themselves have none, so the page uses two labels made up for
  it: `FE-CIS` (feature-extraction CMOS image sensor, ICCCAS 2025) and `MW-SDM` (microwave detection with the supervised
  descent method, ICPICS 2024). They appear in News and in the last Experience card only; to rename one, search for it in
  `index.html`. The titles in Publications and the BibTeX entries are the papers' real titles.
- **Publications**: copy a whole `<article class="pub" id="…"> … </article>` block and change the title, the authors
  (your own name goes in `<span class="me">`, equal contribution is `<sup>*</sup>`), the venue in `<span class="venue">`,
  the links and the BibTeX. Change `id`, `data-bib` and `bib-…` together.
  - **Preview**: the tile has a fixed width and takes its height from the image, so any image fills it; a landscape
    image of about 1.5 : 1 (for example 2250 × 1500 px) keeps the card compact. Use one figure of the paper, or put
    several of its schematic figures side by side in any image editor. Save it twice in `assets/pubs/`: `name.webp`
    (about 2300 px wide) and `name-thumb.webp` (800 px wide), then update the two paths, `width`/`height` (the real
    pixel size of the thumb), `alt` and `data-caption` (the line shown under the enlarged preview; say which figures
    of the paper it shows) in `<a class="pub__fig" …>`. PNG and JPG work too.
  - To swap the preview of an existing paper, overwrite its two files.
- **Experience / Education**: copy an `<article class="card card--org"> … </article>` block (for a card without a
  logo, leave out both the `<span class="org …">` line and the word `card--org`).
- **Honors**: they are listed inside the B.E. card in Education; add an `<li>` to its `<ul class="card__list">`.
- **Service**: add an `<li>` to the `<ul class="list">`.
- **A new section**: add `<section id="xxx" class="section">`, then add `<a href="#xxx">Name</a>` in two places near the top
  of the file: `<div class="nav__sections">` (phone menu) and `<nav class="toc">` (the index on the left).
- **Line breaks**: wrap anything that must stay on one line (a person's name, a venue, "Co-Design") in
  `<span class="nw">…</span>`. Author lists already do this per author.
- **Bio and links**: `<aside class="profile">` and `<section id="about">`.
- **Institution logos on the cards**: Experience and Education cards carry the institution's own logo, centred on
  the card's height (`<span class="org org--nyu"><img src="assets/logos/nyu.png" …></span>`). The files, where each
  came from and what is known of each institution's rules are listed in `assets/logos/README.md`. To change a logo,
  replace its file (any size; it is fitted into one box); to drop one, delete its `<span class="org …">` line and
  take the word `card--org` out of the `<article>` tag of that card.
- **The two emoji after "See you in Sydney!"**: plain emoji characters in that news line (a kangaroo and a beach
  with umbrella, in `<span class="emoji">`; there is no Opera House emoji). Each visitor's device draws them in its
  own style. Change or delete them there, together with the sentence when the news gets old.
- **The box under About** (`<p class="callout">`): two sentences, each in its own `<span>`, each on its own line.
- **The torch beside "New York University"** (left column): `<img class="torch" …>` in the `profile__inst` line;
  delete the tag to have the name alone. The file is `assets/logos/nyu-torch.png` (see the README there).
- **"Last updated"** in the footer: once in each page (and `lastmod` in `sitemap.xml`).
- **Photo**: replace `assets/img/avatar.jpg` and `avatar.webp` (square, about 640×640).
- **Mascot**: she lives in her nest, the `<div class="nest nest--tan" data-pet-nest> … </div>` block: a pet bed she
  stands in, under the page index on the home page (beside it when the window is too short for that, under the
  profile links on windows narrower than 1024 px) and in the heading of the Off duty page. Visitors can pick her up;
  she hops back when released. The bed is a picture, `assets/pet/bed-tan.webp`; write `nest--red` instead of
  `nest--tan` for the other one (`bed-red.webp`). To use a picture of your own, save it with a transparent background
  and set its file and its place in the `.nest` rules of `assets/css/site.css` (the comment there explains the four
  numbers). Her size is `--nest` in the same file, set in two places: on `.nest` (6.25rem) and in the "wide and
  tall" block (7rem). Her lines are `LINES` at the top of `assets/js/pet.js`; her speech bubble opens over her head,
  or at her upper right where the window is wide and tall, or beside her on small screens. To remove her, delete
  the nest block and the `pet.js` `<script>` line from every page (`index.html`, `offduty.html`, `404.html`).
- **The note by her bed** ("My pet whale. Poke her!", home page only): the `<p class="nest__note">` line inside the
  nest block of `index.html`. Change the words there (each sentence is in its own `<span>`; beside the bed they are
  set on two lines); delete the line to have no note. The two small `<svg>` arrows in it are drawn for this site.
- **Left column on the home page**: it is laid out to fit the window. If you add to it (one more link, a longer
  line), the photo becomes a little smaller to make room; on a very short window the photo scrolls away instead.
- **Page width and text size**: the bar at the top, the page and the footer share one width, `--frame` near the top of
  `assets/css/site.css` (80rem = 1280 px). On windows that wide, the text of the right column is one step larger
  (17 px instead of 16 px, and every other size in that column with it): that is `--t` in the `@media (min-width:80em)`
  block of the same file. Delete that block to keep 16 px everywhere; set `--frame:72rem` for a narrower page. The
  About paragraphs keep the same line length at every width (`.prose{max-width:…}`).
- **Colour of links**: the gold of links and other gold text is `--accent-text` near the top of `assets/css/site.css`.
  It is the template's gold, `#d4a562`, whose contrast on white is 2.2:1. For the 4.5:1 that accessibility guidelines
  ask of text, set `--accent-text:#966520` there (a darker, bronze gold); the dark theme is not affected.
- **Without JavaScript** the pages still read in full: the e-mail link is a plain `mailto:`, the two page links stay
  in the top bar on phones, and the theme button, the mascot and the BibTeX buttons are left out.

### Adding photos to the Off duty page

1. Put the image in `assets/photos/` (JPG or WebP, about 1600 px on the long side is plenty).
2. In `offduty.html`, find `<div class="gallery" id="gallery"></div>` and add a block between the two tags:

   ```html
   <figure class="shot" data-hobby="food">
     <a href="assets/photos/FILE.jpg" data-zoom data-caption="Caption shown under the enlarged photo">
       <img src="assets/photos/FILE.jpg" alt="What the photo shows" loading="lazy">
     </a>
     <figcaption>Short caption</figcaption>
   </figure>
   ```

   `data-hobby` is one of `badminton`, `games`, `food`, `anime` (leave it out if none fits).
   Once a hobby has photos, its sticker shows only that hobby's photos. "Photos coming soon." disappears by itself.

## Preview on your computer

Double-click `index.html`. The mascot only moves when the page is served over http (browsers do not let a page read
video pixels from a local file, so she shows as a still image), and `404.html` only works from a server (its links start
at the root of the site). For the full effect:

```
cd this-folder
python3 -m http.server 8000
# then open http://localhost:8000
```

## Publishing with GitHub Pages

This folder (`site/`) is everything that gets published. The CV, the paper PDFs and the original photos live one level
up, outside this folder, so they are never uploaded.

1. Create a public repository named exactly `hanwenliu6825.github.io` (do not let GitHub add a README).
2. In a terminal:

   ```
   cd this-folder
   git init -b main
   git add .
   git commit -m "Homepage"
   git remote add origin https://github.com/hanwenliu6825/hanwenliu6825.github.io.git
   git push -u origin main
   ```
3. Repository Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
4. A minute or two later the site is at `https://hanwenliu6825.github.io`.

After that, `git add . && git commit -m "Update" && git push` publishes any change.

**If the site goes to another address** (a custom domain, for example), replace `https://hanwenliu6825.github.io/`
everywhere it appears: the `<head>` of `index.html` and `offduty.html` (link preview and search data), `sitemap.xml`
and `robots.txt`. `404.html` contains `<base href="/">`, which assumes the site sits at the root of its domain.

To add a CV later, put the PDF in this folder and link to it. `.gitignore` blocks `CV*.pdf` by default, so remove that
line first, and check that the PDF contains nothing you do not want public (a phone number, for example).

## Credits and licences

- **Layout**: after [PRISM](https://github.com/xyjoey/PRISM), MIT License, Copyright (c) 2025 PRISM (its licence text
  is in `LICENSE-PRISM.txt`).
- **Link icons** (e-mail, Google Scholar, GitHub, LinkedIn, ORCID): [Font Awesome Free](https://fontawesome.com) 7.3.1,
  icons under CC BY 4.0; the original files and the full licence are in `assets/icons/`. Brand icons are trademarks of
  their owners and are used here only to point to the matching profiles.
- **Publication previews**: every panel is a figure of the paper itself, unedited apart from trimming the white
  margins and scaling (one exception: Fig. 3 of HyDRA is a wide strip and is turned sideways, as its caption says).
  Several figures are placed side by side so that each preview is one compact image. The previews show schematic
  figures, except for the microwave paper, whose preview shows its imaging results; no bar or line charts are used.
  - DAGent: Figure 2 of the paper (the image file is from the [code repository](https://github.com/hanwenliu6825/DAGent)).
  - MSGM: Figures 1, 2, 3 and 5 of the paper (taken from the PDF).
  - HyDRA: Fig. 1 (from the [code repository](https://github.com/Crazy-Bull/HyDRA)) and Fig. 3 (cut from the PDF).
  - CMOS image sensor (ICCCAS 2025): Figs. 1, 2 and 4, cut from the PDF.
  - Microwave detection (ICPICS 2024): Figs. 8 and 9, taken from the PDF.
- **Fonts**: Inter and Gelasio, SIL Open Font License 1.1.
- **Mascot**: a community fan design, not an official DeepSeek character. Authors, sources and licence
  (CC BY-NC-SA 4.0: attribution required, **non-commercial only**) are listed in `assets/pet/CREDITS.md`.
  The footer of every page carries the attribution; please keep it.
- **Stickers on the Off duty page, the site icon and the two arrows of the note by the mascot's bed**: drawn for this site.
- **The mascot's bed** (`assets/pet/bed-tan.webp`, `bed-red.webp`): pictures supplied by the site owner; only the
  shadow under each bed was removed and the pictures scaled down.
- **Institution logos** (`assets/logos/`): the institutions' own artwork and trademarks, used to say where the work
  was done; sources and notes in `assets/logos/README.md` (the small NYU torch is a cut-out of NYU's logo).
