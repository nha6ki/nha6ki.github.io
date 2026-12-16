---
title: "DeepSeek V4.1 Flash on a Single EVO-X5 Pro"
categories: ["ai", "infra"]
summary: "I ran a 233 GiB model on a mini PC with 192 GB of shared memory and tested how well it could read research papers, tables and figures."
date: "2026-12"
technologies:
  - DeepSeek-V4.1-Flash-1017
  - llama.cpp
  - ROCm
  - Ubuntu
  - Docker Compose
  - Open WebUI
  - RapidOCR
order: 16
featured: true
image: "/images/projects/deepseek-evo-x5-pro.svg"
imageAlt: "An upright GMKtec EVO-X5 Pro with a green power button next to the storage breakdown for DeepSeek V4.1 Flash. The 103 GiB Engram table accounts for 44% of the five model files."
links:
  - label: "Part 1 · Building the system"
    url: "https://dev.to/nha6ki/how-i-ran-a-233-gib-deepseek-v41-flash-model-on-a-mini-pc-with-192-gb-of-ram-3gaf"
  - label: "Part 2 · Performance and paper analysis"
    url: "https://dev.to/nha6ki/how-well-does-deepseek-v41-flash-run-on-a-mini-pc-testing-speed-long-context-and-research-paper-28l0"
  - label: "Configuration, data and figures on GitHub"
    url: "https://github.com/nha6ki/evo-x5-local-llm"
---

## How the model fits

I built a browser-based service for researchers who wanted to ask questions in Japanese about papers written in Japanese or English. My [earlier DeepSeek deployment](/projects/distributed-llm-inference-nvidia-dgx-spark/) used two NVIDIA DGX Spark systems. For this build, I ran the model and the web interface on one **GMKtec EVO-X5 Pro**.

The fifth file in the UD-IQ1_M release holds a **103 GiB lookup table** called Engram. I enabled memory mapping and lazy loading in llama.cpp so it could read the rows it needed from the file on the NVMe drive. The file sizes above describe storage. I did not measure how many rows stayed in RAM.

## System architecture

Researchers connect to **Open WebUI** on port 3000 over the lab network. On the EVO-X5 Pro, Open WebUI runs in Docker and forwards each request to the llama.cpp server at `127.0.0.1:8081/v1`. This keeps the inference API accessible only from the mini PC.

<figure class="project-result-figure" style="width:100%;margin:24px auto" id="system-diagram">
  <a href="/projects/deepseek-evo-x5-pro/architecture.svg" aria-label="Open the full-size EVO-X5 Pro system diagram">
    <picture>
      <source media="(max-width: 640px)" srcset="/projects/deepseek-evo-x5-pro/architecture-mobile.svg">
      <img src="/projects/deepseek-evo-x5-pro/architecture.svg" alt="A lab browser reaches Open WebUI on port 3000. On the EVO-X5 Pro, llama.cpp reads five GGUF files from NVMe, runs inference on the Radeon GPU and encodes attached images on the same GPU. The GPU reserves 160 GiB and Ubuntu sees about 31 GiB. Four slots each have 131,072 tokens." loading="lazy" decoding="async">
    </picture>
  </a>
  <figcaption>The lab setup accepts browser connections over the LAN. The <a style="display:inline" href="https://github.com/nha6ki/evo-x5-local-llm/blob/main/runtime/compose.yaml">example Compose file</a> limits browser access to the host by default.</figcaption>
</figure>

The integrated **Radeon GPU** runs the language model through ROCm. The same GPU now runs the **F16 vision projector**. The projector converts attached images into embeddings for DeepSeek. Open WebUI handles PDFs separately by extracting text.

### How much fits in one request?

I split a total context of **524,288 tokens** across four slots on one server (`-c 524288 -np 4`). Each slot reported a limit of **131,072 tokens**. That budget covers the prompt, chat history, document excerpts, images and the answer. A single request cannot borrow capacity from idle slots.

The server rejected one request with 144,008 tokens, which exceeded the per-slot limit by 12,936. Starting a fresh chat or selecting fewer pages leaves more room for the answer. All four slots handled short requests concurrently. I haven't tested four simultaneous long reviews.

## Optimizing memory allocation

The Radeon GPU and Ubuntu share the same 192 GB of physical memory. I increased the GPU reservation in the BIOS from **128 to 160 GiB**. That gave the GPU more room for the vision projector, but left Ubuntu with roughly half as much memory for applications and the file cache.

<div style="overflow-x:auto" tabindex="0" aria-label="Memory configuration comparison">
<table style="width:100%;font-variant-numeric:tabular-nums;text-align:left;line-height:1.7">
<thead><tr><th>Setting</th><th>Initial</th><th>Revised</th></tr></thead>
<tbody>
<tr><td>Physical memory</td><td>192 GB</td><td>192 GB</td></tr>
<tr><td>GPU reservation</td><td>128 GiB</td><td>160 GiB</td></tr>
<tr><td>Visible to Ubuntu</td><td>~62 GiB</td><td>~31 GiB</td></tr>
<tr><td>GPU use after startup</td><td>~124 GiB</td><td>~135 GiB</td></tr>
<tr><td>Vision projector</td><td>CPU</td><td>GPU</td></tr>
<tr><td>Parallel slots</td><td>4</td><td>4</td></tr>
<tr><td>Tokens per slot</td><td>131,072</td><td>131,072</td></tr>
</tbody>
</table>
</div>

The 233 GiB of model files still exceed physical memory. I kept the 103 GiB Engram table memory-mapped and continued to load rows on demand. I tested two reservations and kept 160 GiB. Other allocations may work equally well.

## Moving the vision projector to the GPU

To isolate the effect of projector placement, I kept the GPU reservation at 160 GiB for both runs. These are the image options I passed to llama.cpp, with the file path shortened.

**CPU projector**

```bash
--mmproj mmproj-F16.gguf --no-mmproj-offload
```

**GPU projector**

```bash
--mmproj mmproj-F16.gguf --mmproj-offload --mmproj-device ROCm0
```

<figure class="project-result-figure" style="width:100%;max-width:720px;margin:24px auto">
  <a href="/projects/deepseek-evo-x5-pro/timings/#vision"><img src="/images/work-samples/local-llm-inference.svg" width="720" height="452" style="width:100%;height:auto" alt="Time to first token fell from 2.765 to 1.487 seconds at 504 × 504, from 9.358 to 3.144 at 1008 × 1008 and from 12.645 to 4.346 at 2000 × 1166." loading="lazy"></a>
  <figcaption>After a warm-up, I timed one request per size and placement. Each synthetic image showed three colored shapes. Both configurations identified all three colors in the correct order at every size.</figcaption>
</figure>

For the largest image, the wait for the first token fell by **8.299 seconds**. This measures the whole request up to the first token, including prompt processing. The test measured latency on a simple task. It tells us little about accuracy on complex figures.

GPU memory use after the image tests rose by **1.39 GiB**. In separate text-only tests, generation averaged **18.56 tokens/s** with the CPU projector and **18.57 tokens/s** with the GPU projector across three 128-token runs each.

[Compare image timings, text generation and memory use →](/projects/deepseek-evo-x5-pro/timings/#vision)

## Where the time went

The original 36 server records cover December 10–15, 2026, before the memory and projector changes. They show how much the length of an answer can affect waiting time.

Two requests with similar input lengths took **7 minutes 5 seconds** and **16 minutes 16 seconds** on the server. The second generated 8,811 additional tokens. Generation accounted for about 537 seconds of the 551-second difference.

[Compare all 36 server timings →](/projects/deepseek-evo-x5-pro/timings/)

## Can it read a figure inside a paper?

I asked about [Figure 2 in Chang et al. (2015)](https://doi.org/10.1371/journal.pbio.1002180.g002). From the PDF alone, the model reported both sample sizes from the caption. OCR recovered labels and percentages, but it was hard to tell which labels belonged together. When I attached the figure as an image, the model could describe the colors and identify five curves in panel C.

A second check showed why I still read the footnotes. The model copied eight requested values from [Table 2](https://doi.org/10.1371/journal.pbio.1002180.t002) correctly, then interpreted a plus sign as performance above chance. One marked result was **28.6%**, well below 50%. The footnote defined a two-sided test, so the sign could indicate a difference in either direction.

## Setup and measurements

On the first reboot, the service tried to use the GPU about a quarter of a second before the kernel registered it. I added a systemd check that waits until llama.cpp can see the GPU. On the next boot, the GPU was ready after 6.4 seconds and the model finished loading after 102.4 seconds, with no service restarts.

After the December 16 changes, I rebooted again. The GPU was ready at 6.4 seconds, the multimodal model loaded at 115.8 seconds and the server began listening at 116.0 seconds. The service started without a retry. These individual boots cannot establish the effect of projector placement on startup time.

[Download all 36 server timings (CSV)](/projects/deepseek-evo-x5-pro/inference.csv). Each row pairs input processing and generation for one server task. The file includes token counts and timings. It omits prompts, responses and uploaded documents.
