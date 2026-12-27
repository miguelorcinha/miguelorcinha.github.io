# miguelorcinha.github.io

Personal academic website of Miguel Reis Orcinha. It is plain HTML, CSS and JavaScript with no build step, and GitHub Pages serves it as it is.

## Where things live

| What | File |
|---|---|
| All the text (About page, affiliations, links, research topics) | `content/config.js` |
| Publications and talks | `bib/*.bib`, copied from the CV, keeping only entries with the `ORCINHA` keyword. |
| Colours, font and headline size | the top of `assets/style.css`. The font, Hanken Grotesk, is in `assets/fonts/`. |
| Pages | `index.html` (home), `about.html`, `publications.html`, `talks.html`. The header bar and footer are shared and drawn by `assets/site.js`. |
| The code that reads the .bib files and draws the page | `assets/site.js` (you shouldn't need to touch it) |
| Images and PDFs | `images/`, `files/` |
| Link preview picture (LinkedIn, chat apps) | `images/preview.png` |
| Logo versions and favicons (the coil mark, black on the highlight yellow) | `images/logo/`, `favicon.*`, `icon-*.png` at the top level |

## Common updates

- **A new paper or talk:** add it to the CV .bib file as usual, then copy the entry into the same file in `bib/`. Copy only entries with the `ORCINHA` keyword, because everything in `bib/` can be read online. It appears on the site automatically, sorted by date.
- **How topic tags work:** they are not stored in the .bib files. The site tags a paper with a research topic when its title contains one of that topic's `keywords` in `content/config.js`. AMS Collaboration papers are always tagged "AMS fluxes", and `alsoFrom: ["variability"]` makes every Time variability paper an AMS fluxes paper too. A paper can have several tags.
- **A new research topic:** copy one of the blocks under `topics:` in `content/config.js` and give it a new name.
- **A paper is in the wrong research topic:** add its bib key to that topic's `include` or `exclude` list in `content/config.js`.
- **Use your own plot for a research topic:** put the image in `images/research/` and set `figure: "images/research/name.png"` for that topic in `content/config.js`. Its white background disappears into the block's colour. That also tints the plot a little, so a plot with large coloured areas looks better as a transparent image with `_clear` in its file name. The second block is dark, so it needs a version with white axes and a transparent background, set as `figureOnDark`.
- **Headline lines:** `\n` in `headline:` starts a new line, so you choose where the big text breaks. Phones ignore these breaks and wrap the text themselves.
- **Italics and links in the text:** in the headline, lead, About paragraphs and research text of `content/config.js`, `*word*` shows in italics and `[PgLis](https://pypi.org/project/pglis/)` becomes a link that opens in a new tab. Research figures open enlarged when clicked.
- **Link to a filtered list:** `publications.html#modulation`, `#variability`, `#ams` or `#cutoff` opens the publications page filtered to that topic.
- **The yellow block on the home page:** it always shows your newest paper, so it updates with the .bib files.
- **The bars on Publications and Talks:** they count the entries listed per year, and clicking one jumps to that year.
- **A new CV PDF:** put it in `files/` and update `cv:` in `content/config.js`.

Rules the site applies: proceedings are shown only when your name is in the author list, theses you supervised are listed with their supervisors and left out of "My papers", AMS Collaboration papers are hidden until the visitor turns them on, and the Talks page lists only talks where you are the first author, collaboration meetings included (they have their own filter).

## Visitor statistics

Visits are counted with [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/), which is free, sets no cookies and stores nothing in the visitor's browser, so no cookie banner is needed. The site does not need to move to Cloudflare.

1. Create a free account at https://dash.cloudflare.com/sign-up.
2. In the dashboard open **Analytics & Logs → Web Analytics**, choose **Add a site**, enter `miguelorcinha.github.io` and click **Done**.
3. Cloudflare shows a JS snippet containing `data-cf-beacon='{"token": "abc123..."}'`. Copy only the token (the long code in quotes) into `analyticsToken:` in `content/config.js`, then publish.

Stats appear in the same Web Analytics page within a few minutes of the first visit. Visits from `localhost` previews are never counted. Visitors who use strict ad blockers are not counted either, so treat the numbers as a lower bound.

## Preview on your computer

The page loads the .bib files, which browsers refuse to do from a file opened directly. Start a small local server in this folder instead:

```sh
cd ~/MY.Website
python3 -m http.server 8000
```

Then open http://localhost:8000 and press Ctrl-C in the terminal when you are done.

## Publish

```sh
git add -A && git commit -m "Update site" && git push
```

GitHub Pages updates https://miguelorcinha.github.io/ within a minute or two.
