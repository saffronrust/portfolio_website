---
title: "fyp_filter"
summary: "A quick Python script and notebook helper to convert CCDS AY25/26 Final Year Project listings from HTML to CSV and filter them interactively."
category: "Python Tooling"
year: "2025"
order: 7
featured: false
repoUrl: "https://github.com/saffronrust/fyp_filter"
tags:
  - "Python"
  - "Jupyter Notebook"
  - "HTML"
  - "CSV"
highlights:
  - "Converts raw CCDS FYP portal HTML exports into structured CSV data"
  - "Interactive CLI script for filtering AY25/26 Final Year Project listings by keywords and supervisor names"
---

## Overview

`fyp_filter` is a lightweight utility created to make browsing and shortlisting **AY25/26 CCDS Final Year Projects** faster than manually scanning the university portal page.

## How It Works

1. **`fyp_to_csv.ipynb`** parses the saved FYP portal page (`Final Year Project (CCDS).html`) and exports the listings to `FYP.csv`.
2. **`fyp.py`** prompts for filter criteria directly in the terminal (supporting partial names/titles without requiring honorifics) and writes matching entries to `filtered_fyp.csv`.
