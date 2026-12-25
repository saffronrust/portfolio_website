---
title: "Systolic Array Digit Classifier"
summary: "8×8 handwritten digit classifier host software, quantized MLP training pipeline, and RP2040/RP2350 MicroPython firmware for the Tiny Tapeout 2×2 INT4 systolic array ASIC."
category: "Silicon & FPGA"
year: "2026"
order: 5
featured: false
repoUrl: "https://github.com/saffronrust/systolic_array_digit_classifier"
related:
  - "2x2-systolic-array"
tags:
  - "Python"
  - "PyQt6"
  - "MicroPython"
  - "INT4 Quantization"
  - "Tiny Tapeout"
highlights:
  - "End-to-end 2-layer (64 → 32 → 10) QAT INT4 MLP training, export, and tiled inference stack"
  - "Cross-platform PyQt6 client with 8×8 drawing canvas, 0–9 score bars, and DFT bring-up tab"
  - "Automatic Simulation Mode when no hardware demo board is connected over USB serial"
  - "RP2040/RP2350 MicroPython firmware driving tt_um_systolic_array and 7-segment PCB output"
---

## Overview

`systolic_array_digit_classifier` is the companion host software and demo-board firmware stack for my custom [2x2 INT4 Systolic Array ASIC](/projects/2x2-systolic-array) ([GitHub](https://github.com/saffronrust/2x2_systolic_array)), taped out on the **Tiny Tapeout GF 26f** shuttle (GlobalFoundries 180 nm).

It covers training, quantization, simulation, live handwritten digit inference, and on-chip Design-for-Test (DFT) characterization — working either on physical silicon or locally through a bit-exact software simulator.

## Stack & Components

1. **Train & Quantize (`train_mlp_qat.py`):** Trains a quantization-aware 2-layer (`64 → 32 → 10`) INT4 MLP on 8×8 MNIST digits, scales activations to `0..8`, quantizes weights to unsigned 4-bit integers (`0..15`) with per-channel affine zero-point/scale parameters, and exports `digit_model.json`.
2. **Interactive Desktop Client (`draw_client.py`):** A cross-platform **PyQt6** dark-theme desktop application (Windows & Linux) with two tabs:
   - **Digit Classifier:** Interactive 8×8 drawing canvas, predicted digit readout, and real-time 0–9 class score bars.
   - **Bring-Up & Characterization:** Live 2D process-corner scatter plot (TT/FF/SS/FS/SF regions), `FMAX` pass/fail bar chart, bring-up controls (`MATMUL`, `BIST`, `FMAX`, `RO`), and serial console.
   - Falls back to **Simulation Mode** automatically when no demo board is attached, with a live USB serial port selector in the header.
3. **Demo Board Firmware (`main.py`):** MicroPython firmware for the Tiny Tapeout demo board's RP2040/RP2350 microcontroller. Tiles both MLP layers across the 4 PEs of `tt_um_systolic_array`, handles dequantization/ReLU/requantization, displays the predicted digit (`0`–`9`) on the PCB's 7-segment LED, and processes serial DFT commands (`MATMUL`, `BIST`, `FMAX`, `RO`).

## Overflow-Free 2×2 INT4 Mapping

Because each processing element performs unsigned 4-bit multiplication with an 8-bit accumulator (max `255`), values are bounded so every 2×2 tile stays overflow-free:

- **Input Pixels & Hidden Activations (`A`):** Scaled/requantized to `0..8`
- **Weights (`W`):** Quantized to unsigned INT4 (`0..15`)
- **Maximum 2×2 MAC Output:** `2 × (8 × 15) = 240` (fits cleanly within 8 bits)
- **Per-Channel Dequantization (MCU / Host):** `out[c] = (acc[c] - zp[c] * sum(x)) * scale[c] + bias[c]`
- **Hidden Layer Activation:** `layer1` outputs pass through `ReLU` and clamp-round back to `0..8` before tiling through `layer2` on the same 2×2 array.
