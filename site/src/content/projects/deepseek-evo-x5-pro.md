---
title: "DeepSeek V4.1 Flash on a Single EVO-X5 Pro"
categories: ["ai", "infra"]
cardSummary: "Run a 233 GiB model on a 192 GB mini PC by loading data from NVMe on demand."
summary: "I ran a 233 GiB model on a mini PC with 192 GB of shared memory. A 103 GiB lookup table stayed on NVMe storage, and Linux loaded pages as the model needed them."
detailSummary: "I ran a 233 GiB model on a mini PC with 192 GB of shared memory to answer questions in Japanese about English research papers. Linux loaded parts of a 103 GiB lookup table from NVMe storage as needed."
date: "2026-12"
technologies:
  - DeepSeek-V4.1-Flash-1017
  - llama.cpp
  - ROCm
  - Ubuntu
  - Docker Compose
  - Open WebUI
  - systemd
order: 16
featured: true
image: "/images/projects/deepseek-evo-x5-pro.svg"
imageAlt: "An upright GMKtec EVO-X5 Pro with a green power button next to the storage breakdown for DeepSeek V4.1 Flash. The 103 GiB Engram table accounts for 44% of the five model files."
---

<div id="can-it-read-a-figure-inside-a-paper"></div>
<h2 id="performance">What I found</h2>

<div class="evo-findings">
  <a href="/projects/deepseek-evo-x5-pro/timings/#vision">
    <strong>Inference speed <span aria-hidden="true">↗</span></strong>
    <span>For one 2,000 × 1,166 test image, moving the vision projector to the GPU cut the wait for the first token from <b>12.645 to 4.346 seconds</b>.</span>
  </a>
  <a href="/projects/deepseek-evo-x5-pro/serving/">
    <strong>Shared use <span aria-hidden="true">↗</span></strong>
    <span>With four concurrent requests, correct short replies rose from <b>12.58 to 27.87 per minute</b>. Median completion time also rose, from 4.8 to 7.3 seconds.</span>
  </a>
  <a id="reading-a-paper" href="/projects/deepseek-evo-x5-pro/document-evaluation/">
    <strong>Paper review <span aria-hidden="true">↗</span></strong>
    <span>DeepSeek identified <b>all five curves</b> when I attached the figure separately. It copied eight table entries correctly but misinterpreted a statistical symbol.</span>
  </a>
</div>

<div data-project-contents></div>

## How the model fits

My [previous deployment](/projects/distributed-llm-inference-nvidia-dgx-spark/) used two DGX Spark systems. Running the model on a single GMKtec EVO-X5 Pro meant working within a smaller memory budget.

The **DeepSeek-V4.1-Flash-1017** model in UD-IQ1_M quantization occupies **233.21 GiB across five GGUF files**. The first four total 130.21 GiB. The fifth holds a 103 GiB Engram lookup table. For a given token sequence, the model selects rows from that table.

<figure class="project-result-figure evo-figure" id="memory">
  <a href="/projects/deepseek-evo-x5-pro/memory.svg" aria-label="Open the full-size memory diagram">
    <picture>
      <source media="(max-width: 680px)" srcset="/projects/deepseek-evo-x5-pro/memory-mobile.svg">
      <img src="/projects/deepseek-evo-x5-pro/memory.svg" width="760" height="468" style="--mobile-ratio:360/668" alt="The first four model files occupy 130.21 GiB and the Engram table occupies 103 GiB. Linux serves mapped pages from cache or storage. The GPU reserves 160 GiB and Ubuntu reports about 31 GiB." decoding="async">
    </picture>
  </a>
  <figcaption>Figure 1. The files live on NVMe storage. The GPU reservation and Linux memory reading below describe the same machine. Only the file sizes are drawn to scale.</figcaption>
</figure>

I enabled `--load-mode mmap` and `--lazy-mode on`. Linux can serve a requested page from its file cache or read it from NVMe. After one startup, the process had mapped the full **103 GiB** file, while roughly **0.001 GiB** of that mapping was resident. That snapshot tells us little about SSD traffic during inference. I did not measure page faults, prefetching or the startup time spent reading the table.

### Why reserve 160 GiB for the GPU?

With a 128 GiB reservation, I measured 4.23 GiB free on the GPU after startup. I raised the BIOS reservation to 160 GiB, then moved the vision projector from the CPU to the GPU. The final configuration left **25.33 GiB of GPU memory free**. The trade-off was less memory for Ubuntu, Open WebUI and the file cache. Ubuntu reported about 31 GiB, down from 62 GiB.

[Compare all three memory configurations and the sensor readings](/projects/deepseek-evo-x5-pro/timings/#memory)

## System architecture

The browser is the only component that needs to run on the reader’s computer. The EVO-X5 Pro runs Ubuntu 24.04 LTS and hosts the interface, inference server, model files and document storage.

<figure class="project-result-figure evo-figure" id="system-diagram">
  <a href="/projects/deepseek-evo-x5-pro/architecture.svg" aria-label="Open the full-size architecture diagram">
    <picture>
      <source media="(max-width: 680px)" srcset="/projects/deepseek-evo-x5-pro/architecture-mobile.svg">
      <img src="/projects/deepseek-evo-x5-pro/architecture.svg" width="760" height="610" style="--mobile-ratio:360/924" alt="A browser reaches Open WebUI over the LAN. Open WebUI stores user data in a Docker volume and calls llama-server on loopback. The server uses ROCm for the language model and F16 vision projector." decoding="async">
    </picture>
  </a>
  <figcaption>Figure 2. A request travels over the lab network to Open WebUI. Only processes on the mini PC can connect directly to the model’s loopback address.</figcaption>
</figure>

### From a question to a reply

1. **Open WebUI assembles the input.** Readers sign in over the LAN on port 3000. Open WebUI v0.14.0 runs in Docker with host networking. The named volume `webui-data` stores the database and uploaded files under `/app/backend/data`.
2. **llama.cpp assigns a slot.** Open WebUI sends the conversation, document text and any attached images to the OpenAI-compatible API at `127.0.0.1:8081/v1`. When all four slots were occupied in my test, the next request waited for one to become free.
3. **The GPU processes the input.** ROCm 10.2.0 runs the language model and the F16 vision encoder and projector on the integrated Radeon GPU. The vision model converts an attached image into embeddings. In this setup, a PDF alone supplies extracted text and leaves the figure pixels out.
4. **Open WebUI streams the reply.** The first event can contain reasoning. I measured both that event and the first character of the answer to capture what readers actually wait for.

### How much fits in a slot?

The server shares the weights across four slots. With `-c 524288 -np 4`, each slot has **131,072 tokens** for the prompt, chat history, document text, images and reply together. Idle slots cannot lend capacity to a longer request.

One input reached 144,008 tokens, already 12,936 over the limit. Starting a new chat removes the previous turns from the input. Selecting fewer pages also leaves more room for the reply. I tested four short requests together and one long retrieval at a time. Four concurrent long reviews remain untested.

<div id="setup-and-measurements"></div>

## Startup

On the first reboot, llama.cpp looked for the GPU about a quarter of a second before the kernel registered it. I added a systemd `ExecStartPre` check that runs `llama-server --list-devices` until `ROCm0` appears.

On the final reboot, the GPU was ready after **6.4 seconds** and the server began listening after **116.0 seconds** without a restart. Docker started Open WebUI separately. Its health check used the configured LAN address. I checked `/health`, `/props` and `/slots` on the model server for readiness, vision support and context size.

<details class="evo-runtime">
<summary>Show the deployed llama-server options</summary>
<p>The systemd service loads the ROCm environment before calling this build of llama.cpp (<code>b1-d317870</code>). The paths below are relative to the model directory. The first shard identifies the full five-file set.</p>
<pre><code>llama-server \
  -m UD-IQ1_M/DeepSeek-V4.1-Flash-1017-UD-IQ1_M-00001-of-00005.gguf \
  --alias deepseek-v41-flash \
  --device ROCm0 \
  --load-mode mmap --lazy-mode on \
  --fit on --fit-target 4096 \
  -c 524288 -np 4 \
  --host 127.0.0.1 --port 8081 \
  --mmproj vision/mmproj-F16.gguf \
  --mmproj-offload --mmproj-device ROCm0</code></pre>
</details>

## Resources

<dl class="evo-resources">
  <div>
    <dt>Articles</dt>
    <dd>
      <a href="https://dev.to/nha6ki/how-i-ran-a-233-gib-deepseek-v41-flash-model-on-a-mini-pc-with-192-gb-of-ram-3gaf">Part 1 · System design</a>
      <a href="https://dev.to/nha6ki/how-well-does-deepseek-v41-flash-run-on-a-mini-pc-testing-speed-long-context-and-research-paper-28l0">Part 2 · Performance and paper review</a>
    </dd>
  </div>
  <div>
    <dt>Code</dt>
    <dd>
      <a href="https://github.com/nha6ki/evo-x5-local-llm">GitHub · Configuration and figures</a>
      <a href="https://github.com/nha6ki/evo-x5-local-llm/blob/main/runtime/compose.yaml">Compose example</a>
      <p>These examples use the earlier CPU projector. The Compose file defaults to localhost. The lab deployment uses a LAN address.</p>
    </dd>
  </div>
  <div>
    <dt>Measurements</dt>
    <dd>
      <a href="https://docs.google.com/spreadsheets/d/1XC9VIxe0CJojTf17EhdFGcRtFoyEaKO57ZDAJ5RFRZE/edit?usp=sharing">QuickBench · Google Sheets</a>
      <a href="/projects/deepseek-evo-x5-pro/timings/#server">Earlier server logs</a>
      <p>The spreadsheet covers nine direct requests. The server logs come from an earlier configuration.</p>
    </dd>
  </div>
</dl>
