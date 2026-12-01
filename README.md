# Tandem Studio

Tandem Studio is a small family studio run by Tanner and his three kids, Mitchell, Keith and Violet, from the Baltimore area. We make things together: games like [Quackers](https://quackersgame.com) and [Par Noir](https://parnoir.club), lessons on building with AI (The Engine Room), and Family Build Nights, free evenings where a kid drives and a grown-up co-pilots.

This repository hosts the studio website, **tandemstudio.org**, through GitHub Pages. The site is plain HTML, CSS and a little JavaScript served from the root of the `main` branch. There is no build step: edit a file, merge to `main`, and it publishes.

## What's here

| Path | What it is |
| --- | --- |
| `index.html` | Studio home page |
| `build-nights/` | Family Build Nights, moved from quackersgame.com/build-nights in the same design (films, d3 visuals in `js/`, media in `media/`) |
| `engine-room/` | The Engine Room "coming soon" page |
| `assets/site.css`, `assets/site.js` | Shared styles and header/reveal behavior for the home and Engine Room pages |
| `assets/form.css`, `assets/interest.js` | The interest sign-up form used on Build Nights and The Engine Room |
| `brand/` | The Pair logo files (mark, lockups, app icons, seal) in SVG and PNG |
| `docs/screenshots/` | Screenshots for pull requests |
| `CNAME` | Points Pages at tandemstudio.org |

## Interest form (free, Google Forms)

The sign-up form on `/build-nights/` and `/engine-room/` sends answers to a Google Form, so they land in a Google Sheet you own. It costs nothing. It never opens an email program. Until it's set up, pressing the button shows a short "sign-ups open soon" note with the contact address.

1. Go to [forms.google.com](https://forms.google.com) and make a new blank form called "Tandem Studio interest".
2. Add these questions, in this order, with these exact types:
   - **Grown-up's first name**: Short answer, required
   - **Email**: Short answer, required
   - **Kid's age**: Multiple choice with the options `Under 8`, `8 - 10`, `11 - 13`, `14 or older`, `More than one child` (the site shows en dashes and "kid", but sends these exact values)
   - **Closer to**: Multiple choice with `Baltimore City`, `Baltimore County`, `Either`, `Somewhere else`
   - **Tell me about**: Checkboxes with `Build nights`, `Online lessons`

   The option text must match exactly, or Google drops the answer. Only first name and email may be required: the site lets people skip the other three, and Google rejects a sign-up that skips a required question.
3. In **Settings > Responses**, turn **Collect email addresses** off (the form has its own email question) and make sure sign-in is not required.
4. In the **Responses** tab, click **Link to Sheets** to get a spreadsheet.
5. Get the IDs: click the three-dot menu > **Get pre-filled link**, type anything into every question, tick one checkbox, and click **Get link**. The link looks like
   `https://docs.google.com/forms/d/e/1FAIpQL.../viewform?usp=pp_url&entry.123456=...&entry.234567=...`
   - The part between `/d/e/` and `/viewform` is the **form ID**.
   - Each `entry.NNNNNN` is one question, in the order you added them.
6. Open `assets/interest.js` and replace the placeholders at the top: `PASTE_FORM_ID_HERE` with the form ID, and each `entry.PASTE_..._ID` with the matching `entry.NNNNNN`.
7. Merge, then send yourself a test sign-up and check that a row shows up in the Sheet.

The form never asks for a kid's name. There is a hidden "leave this empty" field that quietly drops most spam bots.

## Placeholders to fill before or soon after launch

- **Contact email**: `hello@tandemstudio.org` appears on every page but is not set up yet. Search for `PLACEHOLDER (contact email)`.
- **Interest form IDs**: see above.

## Keep in mind

- Public pages say "Baltimore area" or "from Maryland", never the town.
- Kids are first names only. Pages give ages: Mitchell 10 (turns 11 in March 2027), Keith 8, Violet 4. Update them as birthdays pass.
- To add Keith's or Violet's projects, look for `ADD MORE WORK HERE` in `index.html`.
- Build nights: bring your own device, loaners when possible. Don't say "no equipment needed", and don't say a build night has happened until one has.
- No grant details (amounts, night counts, venues, dates) on public pages.
