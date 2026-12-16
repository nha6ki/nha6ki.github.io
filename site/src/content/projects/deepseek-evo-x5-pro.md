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
  - systemd
order: 16
featured: true
image: "/images/projects/deepseek-evo-x5-pro.svg"
imageAlt: "An upright GMKtec EVO-X5 Pro with a green power button next to the storage breakdown for DeepSeek V4.1 Flash. The 103 GiB Engram table accounts for 44% of the five model files."
---

<nav class="evo-index" aria-label="On this page">
  <a href="#system-architecture">Architecture</a>
  <a href="#how-the-model-fits">Memory</a>
  <a href="#reading-a-paper">Paper test</a>
  <a href="#performance">Performance</a>
  <a href="#startup">Startup</a>
  <a href="#resources">Resources</a>
</nav>

## System architecture

A researcher can ask a question in Japanese about an English paper and attach the plot they want to discuss. My [previous DeepSeek setup](/projects/distributed-llm-inference-nvidia-dgx-spark/) used two NVIDIA DGX Spark systems. Here, one **GMKtec EVO-X5 Pro** hosts the web interface, the inference server and the model files.

<figure class="project-result-figure evo-figure" id="system-diagram">
  <a href="/projects/deepseek-evo-x5-pro/architecture.svg" aria-label="Open the full-size architecture diagram">
    <picture>
      <source media="(max-width: 680px)" srcset="/projects/deepseek-evo-x5-pro/architecture-mobile.svg">
      <img src="/projects/deepseek-evo-x5-pro/architecture.svg" width="760" height="610" style="--mobile-ratio:360/924" alt="A browser reaches Open WebUI over the LAN. Open WebUI stores user data in a Docker volume and calls llama-server on loopback. The server uses ROCm for the language model and F16 vision projector." decoding="async">
    </picture>
  </a>
  <figcaption>Figure 1. The browser connects to one service on the lab network. The model API and the data volume stay on the EVO-X5 Pro.</figcaption>
</figure>

### From a question to a reply

1. **Browser → Open WebUI.** Researchers sign in through port 3000 on the lab LAN. Docker Compose runs Open WebUI v0.14.0 in host network mode. Its named volume, `webui-data`, holds the SQLite database and uploaded files under `/app/backend/data`, so they survive a container replacement.
2. **Open WebUI → llama.cpp.** The interface assembles the conversation, document text and any image attachments. It sends the request to the OpenAI-compatible API at `127.0.0.1:8081/v1`. Host networking lets the container reach that loopback address. The model server accepts connections only on the mini PC.
3. **llama.cpp → Radeon GPU.** Ubuntu runs `llama-server` as a systemd service. It assigns a free slot to the request. For an image, the F16 vision encoder and projector turn pixels into embeddings the language model can use. ROCm 10.2.0 runs both image processing and language inference on the integrated GPU.
4. **Reply → browser.** The server streams generated tokens back through Open WebUI. A reader can start reading while the model continues generating the answer.

### How much fits in one request?

I started one server with `-c 524288 -np 4`. The four slots share the model weights. Each slot has a separate **131,072-token** budget for the prompt, conversation history, document excerpts, image tokens and the answer. Idle slots cannot lend their unused capacity to a longer request.

One request contained 144,008 tokens and exceeded the limit by 12,936. Starting a fresh chat drops the previous conversation from the input. Selecting fewer pages also leaves more room for the answer. I verified four simultaneous short requests. I also tested [a fifth request while all four slots were busy](/projects/deepseek-evo-x5-pro/serving/). Four concurrent long reviews remain untested.

## How the model fits

The five **DeepSeek-V4.1-Flash-1017** files in the UD-IQ1_M quantization occupy **233.21 GiB** on NVMe storage. The fifth file alone holds a 103 GiB lookup table called Engram. The key to running this model was allowing different parts of that table to enter and leave physical memory as the model worked.

<figure class="project-result-figure evo-figure" id="memory">
  <a href="/projects/deepseek-evo-x5-pro/memory.svg" aria-label="Open the full-size memory diagram">
    <picture>
      <source media="(max-width: 680px)" srcset="/projects/deepseek-evo-x5-pro/memory-mobile.svg">
      <img src="/projects/deepseek-evo-x5-pro/memory.svg" width="760" height="468" style="--mobile-ratio:360/668" alt="The first four model files occupy 130.21 GiB and the Engram table occupies 103 GiB. Linux serves mapped pages from cache or storage. The GPU reserves 160 GiB and Ubuntu reports about 31 GiB." decoding="async">
    </picture>
  </a>
  <figcaption>Figure 2. The upper bar shows file sizes on disk. The lower boxes label the BIOS reservation and OS reading. Their widths do not represent capacity.</figcaption>
</figure>

### What gets read from the SSD?

I enabled `--load-mode mmap` and `--lazy-mode on` in llama.cpp. The model uses the token sequence to select Engram rows. A memory mapping lets the process address those rows in the file. If a requested page is already in the Linux file cache, the system can reuse it. A cache miss can require a read from the NVMe drive.

After one startup, the process mapped **103 GiB** for the fifth file, while its resident mapping measured about **0.001 GiB**. That snapshot does not tell us how much of the file Linux cached elsewhere, how many rows later requests used or how much time the server spent waiting for storage.

### Optimizing memory allocation

The integrated GPU and Ubuntu draw on the same physical memory. Increasing the BIOS reservation from 128 to 160 GiB gave the GPU more headroom and reduced the space Ubuntu could use for services and cached files. I tested the reservation change first, then moved the projector.

<table class="evo-table">
<caption>Memory snapshots after startup, in GiB</caption>
<thead><tr><th scope="col">GPU reserved</th><th scope="col">Projector</th><th scope="col">GPU used</th><th scope="col">GPU free</th><th scope="col">OS sees</th></tr></thead>
<tbody>
<tr><td>128</td><td>CPU</td><td>123.77</td><td>4.23</td><td>~62</td></tr>
<tr><td>160</td><td>CPU</td><td>133.60</td><td>26.40</td><td>~31</td></tr>
<tr><td>160</td><td>GPU</td><td>134.67</td><td>25.33</td><td>~31</td></tr>
</tbody>
</table>

I kept the third configuration. It left **25.33 GiB** free within the GPU reservation at startup and maintained all four slots. These snapshots measure total GPU memory use, including working buffers. I did not measure the peak under four simultaneous image requests or test other BIOS allocations.

[Explore memory allocation →](/projects/deepseek-evo-x5-pro/timings/#memory)

<div id="can-it-read-a-figure-inside-a-paper"></div>

## Reading a paper

I used [Figure 2 in Chang et al. (2015)](https://doi.org/10.1371/journal.pbio.1002180.g002) to check what the model could actually see. The same figure reached the model in three different forms.

<dl class="evo-inputs">
  <div><dt>PDF text</dt><dd>Open WebUI extracted the paper and caption. The model reported the two sample sizes, 121 and 61. It could not see the curves or their colors.</dd></div>
  <div><dt>PDF with OCR</dt><dd>In a separate test, RapidOCR recovered labels and percentages. Some labels lost their positions, making it difficult to match them to the correct axes and panels.</dd></div>
  <div><dt>Image attachment</dt><dd>I attached the figure separately alongside the PDF. DeepSeek could then describe the colors and identify five curves in panel C.</dd></div>
</dl>

For questions about a plot, I attach the figure as an image and keep the PDF in the same request for the methods and caption. In this setup, uploading a PDF alone does not automatically send its figures to the vision encoder.

[Table 2](https://doi.org/10.1371/journal.pbio.1002180.t002) exposed a different limitation. The model copied eight requested values correctly but interpreted a plus sign as performance above chance. One marked result was **28.6%**, below the 50% chance level. The footnote described a two-sided test, so the sign could indicate a difference in either direction.

[Compare the three inputs against Figure 2 and inspect eight table entries →](/projects/deepseek-evo-x5-pro/document-evaluation/)

### How long does a follow-up take?

I used synthetic records to measure how long it took to find an exact value in a document. With 65,533 text tokens, DeepSeek returned all five codes I had placed at different positions. That one response took **9 minutes 6 seconds** to complete.

In a separate 8K test, I kept the document unchanged and asked another question. The server reused 8,202 of 8,227 input tokens. The first output arrived after **0.654 seconds**, compared with 26.602 seconds on the first read. The follow-up answer text began after 2.810 seconds. The stream can include reasoning before the answer.

[Inspect the long-text tests](/projects/deepseek-evo-x5-pro/document-evaluation/#retrieval) · [Compare document edits and follow-ups](/projects/deepseek-evo-x5-pro/document-evaluation/#cache)

## Performance

### Moving the vision projector to the GPU

With 160 GiB reserved in both configurations, I changed the placement of `mmproj-F16.gguf` from `--no-mmproj-offload` to `--mmproj-offload --mmproj-device ROCm0`. The language model continued to use the same GPU.

For a **2000 × 1166** image, the first token arrived in **4.346 seconds**, down from **12.645 seconds**. That saved 8.299 seconds, or 65.6% of the original wait.

<figure class="project-result-figure" style="width:100%;max-width:720px;margin:24px auto">
  <a href="/projects/deepseek-evo-x5-pro/timings/#vision"><img src="/images/work-samples/local-llm-inference.svg" width="720" height="452" style="width:100%;height:auto" alt="Time to first token fell from 2.765 to 1.487 seconds at 504 × 504, from 9.358 to 3.144 at 1008 × 1008 and from 12.645 to 4.346 at 2000 × 1166." loading="lazy"></a>
  <figcaption>Figure 3. Client-side time to first token includes image and prompt processing. Each bar represents one request after a warm-up.</figcaption>
</figure>

I used synthetic images with three colored shapes and asked the model to name the colors in order. All six measured requests returned the correct sequence. This simple task kept the answers short and let me measure latency. It provides little evidence about accuracy on complex plots.

After the image tests, GPU memory use was **1.39 GiB higher** with the GPU projector. In a separate text-only test, generation averaged 18.56 tokens/s with the CPU projector and 18.57 tokens/s with the GPU projector. The difference was smaller than the variation across three runs of 128 tokens per configuration.

[Compare image latency](/projects/deepseek-evo-x5-pro/timings/#vision) · [Inspect text generation rates](/projects/deepseek-evo-x5-pro/timings/#generation)

### Where the time went

I ran five short tests on December 16 with **160 GiB reserved for the GPU** and the **GPU vision projector** loaded. I sent synthetic token sequences directly to llama.cpp, disabled prompt reuse and fixed each response at 64 tokens. The client ran on the mini PC, so the timings exclude browser and PDF processing.

With one active request, increasing the input from 512 to 8,192 tokens raised the wait for the first token from **1.561 to 25.076 seconds**. Once generation began, the server delivered between 17.66 and 17.89 tokens/s across the three input lengths.

### What happens when four requests arrive together?

<table class="evo-table">
<caption>512 input tokens and 64 output tokens per request</caption>
<thead><tr><th scope="col">Requests</th><th scope="col">First token</th><th scope="col">All finished</th><th scope="col">Combined output</th></tr></thead>
<tbody>
<tr><td>1</td><td>1.561 s</td><td>5.083 s</td><td>12.59 tok/s</td></tr>
<tr><td>2</td><td>2.797 s</td><td>7.076 s</td><td>18.09 tok/s</td></tr>
<tr><td>4</td><td>5.433 s</td><td>11.248 s</td><td>22.76 tok/s</td></tr>
</tbody>
</table>

Four requests produced **256 tokens in 11.248 seconds**. Combined output per second rose by **81%**, while each reader waited about **3.5 times as long** for the first token. Combined output includes the time spent processing prompts. Each condition ran once, so these figures describe one short test, with no estimate of run-to-run variation.

[Explore prompt lengths](/projects/deepseek-evo-x5-pro/timings/#prompt) · [Compare concurrent requests](/projects/deepseek-evo-x5-pro/timings/#concurrency) · [View all nine requests in Google Sheets](https://docs.google.com/spreadsheets/d/1XC9VIxe0CJojTf17EhdFGcRtFoyEaKO57ZDAJ5RFRZE/edit?usp=sharing)

### When all four slots are busy

I also measured the time to a correct short answer through Open WebUI. With four requests at once, the system returned **27.87 correct replies per minute** during the test batches, up from 12.58 with one at a time. Median completion time per request rose from 4.804 to 7.291 seconds. These tests used one account and variable-length responses.

In another trial, I sent a fifth request while the first four were still generating. It returned HTTP 200 and the correct code. From submission, the first stream output took 19.897 seconds, the answer text took 22.161 seconds and the reply finished in 22.708 seconds. Three earlier requests were still running.

[Follow the five requests on one timeline](/projects/deepseek-evo-x5-pro/serving/) · [Compare short questions during long prompts](/projects/deepseek-evo-x5-pro/serving/#timing)

<details class="evo-runtime">
<summary>Earlier server logs · December 10–15, 2026</summary>

The earlier 36 server records cover December 10–15, 2026, before the memory and projector changes. Two requests took similar amounts of time to process their inputs, yet one took over twice as long to finish.

<table class="evo-table">
<caption>Two requests from the original server logs</caption>
<thead><tr><th scope="col">Input tokens</th><th scope="col">Output tokens</th><th scope="col">Input time</th><th scope="col">Generation</th><th scope="col">Total</th></tr></thead>
<tbody>
<tr><td>35,868</td><td>2,501</td><td>260 s</td><td>165 s</td><td>425 s</td></tr>
<tr><td>37,203</td><td>11,312</td><td>274 s</td><td>702 s</td><td>976 s</td></tr>
</tbody>
</table>

The second answer included 8,811 more tokens. Generation accounted for about **537 of the 551 additional seconds**. These server totals add input processing and generation. They exclude document extraction, queueing and network transfer.

[Compare all 36 server timings →](/projects/deepseek-evo-x5-pro/timings/#server)

</details>

<div id="setup-and-measurements"></div>

## Startup

On the first reboot, llama.cpp tried to use the GPU about a quarter of a second before the kernel registered it. I added an `ExecStartPre` check to `deepseek-llama.service`. It runs `llama-server --list-devices` and waits for `ROCm0` before starting the server. The next boot reached model readiness in 102.4 seconds.

After the December 16 changes, I rebooted again. The GPU was ready at **6.4 seconds**, the multimodal model loaded at **115.8 seconds** and the server began listening at **116.0 seconds**. The service needed no restart. Two individual boots cannot establish how projector placement affects startup time.

Docker starts Open WebUI separately. Its health check calls the web interface on the configured LAN address and port. I also checked the model server’s `/health`, `/props` and `/slots` endpoints to confirm readiness, vision support and the four context limits.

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

- [Part 1 · Building the system](https://dev.to/nha6ki/how-i-ran-a-233-gib-deepseek-v41-flash-model-on-a-mini-pc-with-192-gb-of-ram-3gaf) and [Part 2 · Performance and paper analysis](https://dev.to/nha6ki/how-well-does-deepseek-v41-flash-run-on-a-mini-pc-testing-speed-long-context-and-research-paper-28l0) document the original deployment.
- [Configuration examples and figure sources](https://github.com/nha6ki/evo-x5-local-llm) cover the earlier CPU projector. The [example Compose file](https://github.com/nha6ki/evo-x5-local-llm/blob/main/runtime/compose.yaml) binds the web interface to localhost by default. The lab installation uses its LAN address.
- View the December 16 [prompt length and concurrency results in Google Sheets](https://docs.google.com/spreadsheets/d/1XC9VIxe0CJojTf17EhdFGcRtFoyEaKO57ZDAJ5RFRZE/edit?usp=sharing).
- Explore [image latency](/projects/deepseek-evo-x5-pro/timings/#vision), [generation speed](/projects/deepseek-evo-x5-pro/timings/#generation) and [memory, power and temperature](/projects/deepseek-evo-x5-pro/timings/#memory). The [36 earlier server timings](/projects/deepseek-evo-x5-pro/timings/#server) cover the original configuration.
