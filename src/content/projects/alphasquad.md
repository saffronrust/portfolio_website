---
title: "AlphaSquad"
summary: "An AI for the board game Squadro built using Monte Carlo Tree Search (MCTS) and reinforcement learning."
category: "AI & Game Theory"
year: "2025"
order: 3
featured: true
repoUrl: "https://github.com/saffronrust/AlphaSquad"
tags:
  - "MCTS"
  - "Reinforcement Learning"
  - "Game AI"
  - "Search Algorithms"
highlights:
  - "Game-playing AI engineered for the abstract strategy board game Squadro"
  - "Combines Monte Carlo Tree Search (MCTS) with reinforcement learning"
  - "Models asymmetric piece movement, jump mechanics, and strategic blocking"
---

## Overview

**AlphaSquad** is an AI for the abstract strategy board game **Squadro**, built by combining **Monte Carlo Tree Search (MCTS)** with **reinforcement learning**, inspired by Google's AlphaGo and AlphaZero.

Squadro presents an interesting tactical search problem despite its compact ruleset: each piece moves at a different speed depending on its lane, and jumping over opponent pieces sends them back to their last turnaround point. This creates sharp tempo swings and rich blocking dynamics that reward lookahead search paired with learned evaluation. The game is fully deterministic, which means in theory, there exists an optimal strategy.

## Approach

- **Monte Carlo Tree Search (MCTS)**: Explores future board states through guided simulation and backpropagation to select strong moves under time and compute constraints.
- **Reinforcement Learning**: Improves policy guidance and state evaluation through self-play learning loops, strengthening tactical play over pure random rollouts.
- **Exact Game Rules Modeling**: Captures Squadro's asymmetric track speeds, capture-by-jump mechanics, and win condition (returning four of five pieces).

Explore the implementation and training code in the [AlphaSquad repository](https://github.com/saffronrust/AlphaSquad).
