---
title: "Darksight — Final Year Project"
summary: "An offensive data preprocessing tool designed to poison and disrupt Vision-Language Models (VLMs) using Nightshade, built as part of my Final Year Project."
category: "Adversarial ML Defense"
year: "2026"
order: 6
featured: false
repoUrl: "https://github.com/saffronrust/fyp_darksight"
related:
  - "daybreak"
tags:
  - "Python"
  - "PyTorch"
  - "Qwen2-VL"
  - "LoRA"
  - "Nightshade"
highlights:
  - "Offensive companion pipeline built for investigating data poisoning on text-to-image and Vision-Language Models"
  - "7-step reproducible workflow covering dataset conversion, splitting, LoRA fine-tuning, and clean vs. poisoned evaluation"
  - "Pairs with fyp_nightshade for generating poisoned training datasets"
---

## Overview

**Darksight** (`fyp_darksight`) is an offensive data preprocessing pipeline built as part of my Final Year Project to investigate how **Nightshade** data poisoning affects **Vision-Language Models (VLMs)**. It complements [Daybreak — Final Year Project](/projects/daybreak), which focuses on defensive preprocessing to mitigate Nightshade perturbations.

## Pipeline Workflow

The repository organizes the experiment into a 7-step workflow using the [512×512 Dogs Images dataset](https://www.kaggle.com/datasets/greg115/dogs-big) from Kaggle for evaluation:

1. **Poison the Dataset with Nightshade** — preprocess source images using my implementation in [fyp_nightshade](https://github.com/saffronrust/fyp_nightshade).
2. **Convert Dataset Format (`VLM_dataset_conversion.py`)** — convert the poisoned dataset into the input format required for VLM fine-tuning.
3. **Create Dataset Splits (`prepare_split.py`)** — generate train, validation, and test splits from the caption annotations (`cap.json`).
4. **Fine-Tune the VLM (`train_qwen2vl_lora.py`)** — run LoRA fine-tuning on Qwen2-VL.
5. **Generate Descriptions (`output_clean_VLM.py` & `output_poisoned_VLM.py`)** — produce text descriptions from both clean and poisoned VLM models.
6. **Evaluate Models (`evaluate_VLM.py`)** — compare clean vs. poisoned model outputs and write metrics to `evaluation_results.json`.
7. **Analyze Results (`process_results.py`)** — parse and summarize the evaluation JSON output.

## Key Files

- `VLM_dataset_conversion.py`, `prepare_split.py` — dataset formatting and splitting scripts
- `train_qwen2vl_lora.py` — LoRA fine-tuning script for Qwen2-VL
- `output_clean_VLM.py`, `output_poisoned_VLM.py` — inference scripts for clean and poisoned comparisons
- `evaluate_VLM.py`, `process_results.py` — automated evaluation and result parsing
