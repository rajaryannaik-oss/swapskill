# SkillSwap

A skill-swap platform where people list the skills they **offer** and the skills they **want**, and the app matches them to each other.

Built for the Generative AI track assessment (Project #37, Social & Community) by Raj Aryan Naik.

## Features

1. **Offer and request skills** – add skills you can teach and skills you want to learn on your profile.
2. **Matching logic (two-way rule)** – a *two-way match* needs both sides to gain: my offer = their want **and** their offer = my want. A *one-way match* works in only one direction. Results are ranked by score.
3. **Contact / request flow** – send a swap request with a message, then track it as pending, accepted or declined. Email is revealed only after acceptance.
4. **User profiles** – name, city, bio, email, offered and wanted skills. View any profile from Discover or Matches.

Extras: search by skill/name/city, live match preview in the hero, responsive layout, keyboard focus styles, data saved in `localStorage`.

## Tech stack

Plain HTML, CSS and JavaScript. No build step, no dependencies. Fonts come from Google Fonts.

## Run locally

Open `index.html` in a browser, or run `npx serve .` in this folder.

## Deploy

Works on Vercel, Netlify, GitHub Pages or any static host. Set the root directory to the folder containing `index.html`.

## Project structure

```
index.html   page structure
style.css    styling
app.js       data, matching rule, views, request flow
```

## Demo notes

- Sample people are pre-loaded so matches show immediately. Your own profile is the first entry and can be edited.
- In **Requests → Sent**, "Simulate their reply" accepts a request so you can test the full flow without a backend.
- Reset the demo data by clearing site data for the page in your browser.
