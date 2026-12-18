# Poly UAS website

The site for Cal Poly Unmanned Aircraft Systems, live at **https://polyuas.org**.
It is plain HTML, CSS and JavaScript hosted free on GitHub Pages. There is no build step, no server and no monthly bill.

**Site analytics: [polyuas.org/dashboard](https://polyuas.org/dashboard).** Visits, pages, where people came from, devices, scroll depth and Donate/sponsor clicks. Paste the club's GoatCounter API key the first time ([details](#analytics-dashboard)).

## Change something on the site

`main` is the live site and is locked: only org admins can merge into it. Everyone else works on `dev`:

1. Make your changes on `dev`, or on a branch made from `dev`.
2. Open a pull request into `dev` and have another officer look it over.
3. When `dev` looks right, open a pull request from `dev` into `main` and ask an admin to merge it. Merging publishes.

The steps below show how to edit a file on GitHub. Pick `dev` in the branch menu first.


1. Open the file on GitHub (`index.html`, `team.html` and so on) and click the pencil icon.
2. Edit the text between the tags. Leave the `<...>` tags as they are.
3. Click **Commit changes**. Once it is merged into `main`, the site updates in 1 to 3 minutes.

| To change | Edit |
|---|---|
| Menu, Donate link, Slack invite, Instagram and LinkedIn, club email | `js/config.js` |
| Home page | `index.html` |
| Competitions and the research section | `competitions.html` |
| Officers and headshots | `team.html` (photos go in `img/`) |
| Sponsor logos and sponsor levels | `sponsorship.html` (logos go in `img/logos/`) |
| Aircraft pages | `aircraft.html`, `shadowfax.html`, `osiris.html`, `munin.html` |

Tips:
- Use `.webp` or `.jpg` images under about 300 KB. Big photos make the site slow on phones.
- The Slack invite link expires now and then. Make a new one in Slack and paste it into `js/config.js`.
- If something breaks, open **Commits** on GitHub, find the last good one and revert to it.

## Sponsors and email

There are no forms on the site. The **Email us about sponsoring** button opens an email to polyuas@calpoly.edu with the subject already filled in. To change the address, edit `email` in `js/config.js` and the `mailto:` link in `sponsorship.html`.

Donations go to the club's Cal Poly Giving page (the `donate` link in `js/config.js`).

## Analytics dashboard

Open **https://polyuas.org/dashboard**. Search engines don't index it and no page links to it.

- The first time, paste the club's GoatCounter API key. It is saved in your browser only, and **Sign out** removes it.
- The dashboard shows visits per day, the most-visited pages, where visitors came from, country, device, browser and OS, how far people scroll, time on page, and clicks on Donate, the sponsor email and outside links.
- Use the buttons at the top to switch between 24 hours, 7 days, 30 days, 90 days and a year.
- **Full GoatCounter dashboard** opens GoatCounter's own view for anything more.

The counting is anonymous: no cookies and no personal data. That is why the footer only needs a one-line note.

Account: GoatCounter site `polyuas` (https://polyuas.goatcounter.com), registered to polyuas@calpoly.edu. The login is in **Club Passcodes**, in the officers' Officer Transition folder on Drive.
To make a new API key, go to GoatCounter › Settings › API and give it the "Read statistics" permission only. Share the key with officers directly, never in the repo.
The site code sits in `js/config.js` as `analytics: "polyuas"`. Leaving it empty turns analytics off.

## Domain

- The domain is polyuas.org, registered at Squarespace Domains and paid through July 2028.
- **Before it renews, move it to a cheaper registrar in a club-owned account.** Cloudflare Registrar sells .org at cost, about $11 a year (checked October 2026). Squarespace charges more; its renewal price is shown under Billing. To move it: unlock the domain and get the transfer code in Squarespace, start the transfer at Cloudflare, then copy the DNS records below into Cloudflare's DNS, which it requires. Do this a month or more before the July 2028 renewal date.
- DNS at Squarespace: four `A` records on `@` pointing to 185.199.108.153, .109.153, .110.153 and .111.153, plus a `CNAME` from `www` to `polyuas.github.io`. Leave the Email Security records alone.
- The `CNAME` file in this repo must contain `polyuas.org`.
- In repo Settings › Pages the custom domain is polyuas.org and **Enforce HTTPS** is on. Changing these needs an org admin.

## Who can change what

- Anyone with write access to `PolyUAS/polyuas-site` can edit `dev`. Only org admins can merge into `main`.
- Pages settings and adding people need an admin of the PolyUAS GitHub org.
- Pass access on to the next officers every year.
