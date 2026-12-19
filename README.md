# Poly UAS website

The site for Cal Poly Unmanned Aircraft Systems, live at **https://polyuas.org**.
It is plain HTML, CSS and JavaScript hosted free on GitHub Pages. There is no build step, no server and no monthly bill.

**Site analytics: [polyuas.org/dashboard](https://polyuas.org/dashboard).** Visits, pages, where people came from, devices, scroll depth and Donate/sponsor clicks. Access key: `shadowfax` ([details](#analytics-dashboard)).

## Change something on the site

`main` is the live site and is locked: only org admins can merge into it. Everyone else works on `dev`:

1. Make your changes on `dev`, or on a branch made from `dev`.
2. Open a pull request into `dev` and have another officer look it over.
3. When `dev` looks right, open a pull request from `dev` into `main` and ask an admin to merge it. Merging publishes.

The easiest way to make changes is with Claude: see [Editing with Claude](#editing-with-claude). For a quick text fix by hand, pick `dev` in the branch menu on GitHub, then:

1. Open the file on GitHub (`index.html`, `team.html` and so on) and click the pencil icon.
2. Edit the text between the tags. Leave the `<...>` tags as they are.
3. Click **Commit changes**. Once it is merged into `main`, the site updates in 1 to 3 minutes.

| To change | Edit |
|---|---|
| Menu, Donate link, Slack invite, Instagram and LinkedIn, club email | `js/config.js` |
| Home page, including Competitions and Research | `index.html` |
| Officers and headshots | `team.html` (photos go in `img/`) |
| Sponsor logos and sponsor levels | `sponsorship.html` (logos go in `img/logos/`) |
| Aircraft pages | `shadowfax.html`, `osiris.html`, `munin.html` |

Tips:
- Use `.webp` or `.jpg` images under about 300 KB. Big photos make the site slow on phones.
- The Slack invite link expires now and then. Make a new one in Slack and paste it into `js/config.js`.
- If something breaks, open **Commits** on GitHub, find the last good one and revert to it.

## Editing with Claude

This site was built with Claude, and you don't need to know how to code to keep it going. Describe the change and Claude edits the files.

**In the browser:** go to [claude.ai/code](https://claude.ai/code), connect a GitHub account that has write access to this repo, and pick `PolyUAS/polyuas-site`.

**On your computer:** clone the repo, open the folder in [Claude Code](https://code.claude.com/docs) and ask to see the site locally before you push anything.

Start with something like this:

> Read README.md first. Work on a new branch from `dev`. On the Team page, add Jane Doe as Software Lead using the photo I attached. Check it at phone and desktop size, show me screenshots, then open a pull request into `dev`.

What works well:
- Ask for one change at a time, and name the page and section.
- Attach the photo, or a screenshot with what you want changed.
- Most visitors are on phones, so always ask for a phone check.
- Look at the result yourself before it goes to `main`.

**One rule:** check every result or stat against the official results before it goes up.

## Sponsors and email

There are no forms on the site. The **Email us about sponsoring** button opens an email to polyuas@calpoly.edu with the subject already filled in. To change the address, edit `email` in `js/config.js` and the `mailto:` link in `sponsorship.html`.

Donations go to the club's Cal Poly Giving page (the `donate` link in `js/config.js`).

## Analytics dashboard

Open **https://polyuas.org/dashboard**. Search engines don't index it and no page links to it.

- The access key is `shadowfax`. Your browser remembers it, and **Sign out** forgets it. Anyone with it can view the stats, but nobody can change anything.
- The dashboard shows visits over time, devices, where visitors came from, how far people scroll on Home, time on a page, top pages, countries, and clicks on Donate, the sponsor email and outside links.
- Numbers refresh every 15 minutes. GoatCounter allows 500 requests an hour per network; if that runs out, the dashboard shows the last saved numbers.
- Use the buttons at the top to switch between 24 hours, 7 days, 30 days, 90 days and a year.
- **Full GoatCounter dashboard** opens GoatCounter's own view for anything more.

The counting is anonymous: no cookies and no personal data. That is why the footer only needs a one-line note.

Account: GoatCounter site `polyuas` (https://polyuas.goatcounter.com), registered to polyuas@calpoly.edu. 
To make a new API key, go to GoatCounter › Settings › API and give it the "Read statistics" permission only. The dashboard holds that key encrypted with the access key (`SEALED` in `dashboard.html`), so a new key has to be sealed again. Deleting the key in GoatCounter shuts off public viewing.
The site code sits in `js/config.js` as `analytics: "polyuas"`. Leaving it empty turns analytics off.

## Domain

- polyuas.org is registered at Squarespace Domains, paid through July 2028, and managed by Zeke. Ask Zeke for DNS changes or a transfer.
- DNS at Squarespace: four `A` records on `@` pointing to 185.199.108.153, .109.153, .110.153 and .111.153, plus a `CNAME` from `www` to `polyuas.github.io`. Leave the Email Security records alone.
- The `CNAME` file in this repo must contain `polyuas.org`.
- In repo Settings › Pages the custom domain is polyuas.org and **Enforce HTTPS** is on. Changing these needs an org admin.

## Who can change what

- Anyone with write access to `PolyUAS/polyuas-site` can edit `dev`. Only org admins can merge into `main`.
- Pages settings and adding people need an admin of the PolyUAS GitHub org.
- Pass access on to the next officers every year.
