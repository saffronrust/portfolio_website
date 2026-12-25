---
title: "ppclanraidscheduler"
summary: "A Discord bot built to coordinate weekly Destiny 2 raid timings for my clan, reading and writing directly to Google Sheets as a lightweight database."
category: "Discord Bot"
year: "2024"
order: 8
featured: false
repoUrl: "https://github.com/saffronrust/ppclanraidscheduler"
blogUrl: "https://saffronrust.blog/blog/how-chatgpt-saved-my-discord-bot/"
blogTitle: "How ChatGPT Saved My Discord Bot"
blogLabel: "Read the blog post"
related:
  - "verity-companion"
tags:
  - "Node.js"
  - "JavaScript"
  - "discord.js"
  - "Google Sheets API"
  - "Discord Bot API"
highlights:
  - "Automates weekly raid scheduling inside Discord using slash commands"
  - "Uses Google Sheets as the backend database for zero-friction adoption and easy manual fallback"
  - "Detects viable raid slots automatically once 6 or more players register the same timing"
---

## Overview

`ppclanraidscheduler` is a personal **Node.js** Discord bot written with **discord.js** and the **Google Sheets API** to simplify scheduling weekly Destiny 2 raids with my clan.

## Motivation

- **Why a Discord bot?** Discord is already our clan's primary communication channel, so letting members manage timings directly inside the server removes friction.
- **Why Google Sheets instead of Firestore/MongoDB?** Keeping Google Sheets as the backing store preserved our existing workflow — and if the bot ever fails, everyone can still update the sheet manually.

## Slash Commands

- `/add [timings]` — adds a member and their weekly available timings to the sheet
- `/check` — checks for viable raid slots where **6 or more players** share the same timing
- `/update [timings]` — updates an existing member's registered timings
- `/remove` — removes a member's entry from the sheet
- `/removeall` — clears the sheet to reset for the next week
- `/help` — lists all available bot commands

## Tech Stack

- **Runtime & Language:** Node.js (v16.6+), JavaScript
- **APIs:** Discord Bot API (`discord.js` v13+), Google Sheets API via Google API Client Library
