---
title: "HTCondor Setup and User Guide"
categories: ["infra"]
cardSummary: "Set up and monitor a lab computing pool with runnable examples in two languages."
summary: "A bilingual guide to building and using an HTCondor pool in a research lab, with runnable examples, troubleshooting references, and a monitoring dashboard."
date: "2026-12"
technologies: ["HTCondor", "Ubuntu", "Python", "PyTorch", "MATLAB", "DAGMan"]
order: 15
featured: true
image: "/images/projects/htcondor-lab-guide.png"
imageAlt: "English guide homepage showing a server connected to two workstations and starting points for administrators, participants, and users."
links:
  - label: "Read the Guide (English)"
    url: "https://nha6ki.github.io/htcondor-lab-guide/en/"
    icon: book
  - label: "Read the Guide (Japanese)"
    url: "https://nha6ki.github.io/htcondor-lab-guide/"
    icon: book
  - label: "GitHub"
    url: "https://github.com/nha6ki/htcondor-lab-guide"
---

## Where to start

I organized the English and Japanese editions around three tasks. Administrators start with Chapters 1–2 to build a pool. Participants use Chapter 3 to connect a workstation, and administrators admit it in Chapter 4. Researchers who already have access can go straight to [Chapter 5](https://nha6ki.github.io/htcondor-lab-guide/en/first-job/) to submit a job and check the result.

## Running and monitoring jobs

Chapters 6–10 cover shared Python environments, GPU computing with PyTorch, compiled MATLAB programs, and job dependencies. In the [DAGMan example](https://nha6ki.github.io/htcondor-lab-guide/en/dagman/), four jobs calculate means independently. A final job combines their results into one CSV file.

The seven appendices cover commands, submit and DAG files, configuration, troubleshooting, networking, and NVIDIA driver and Linux kernel updates.

The [downloads](https://nha6ki.github.io/htcondor-lab-guide/en/downloads/) include the guide and example files, plus **HTCondor Pool Status**, a web dashboard with a GPU memory monitor. Researchers can check which machines are running jobs and see how much GPU memory is in use.

For details on how I operate the lab’s shared workstations, see [An HTCondor Pool for Lab Research Computing](/projects/htcondor-gpu-pool/).
