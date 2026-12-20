---
title: 'Camunda 8 getting started: set up a local workflow lab'
date: '2026-12-18'
summary: Set up a small Camunda 8 learning environment and define the rocket-launch workflow before modeling it.
tags: [BPMN, 'Camunda 8', 'Getting started']
published: true
format: 'BPMN · Camunda 8 · Getting started'
featured: false
---

This is the first note in a small **BPMN → Camunda 8** getting-started path. The goal is deliberately modest: install a local runtime, understand the pieces, and agree on the workflow we are about to model.

This walkthrough targets Camunda 8.10 and Desktop Modeler 5.54. Names may move slightly between releases, but the concepts stay the same.

## What we are building

Our example is a rocket launch process. A mission supplies a name and a fuel percentage. The process checks whether there is enough fuel, waits through a countdown, chooses a destination, runs two independent activities, and produces a report. Low fuel takes an explicit business abort path.

```mermaid
flowchart LR
    S((Start)) --> P[Pre-flight check]
    P --> X{Systems go?}
    X -->|GO| T((10-second timer))
    X -->|Default: NO-GO| A[Abort mission]
    A --> E1((Mission scrubbed))
    T --> D[Plot destination]
    D --> F{Parallel split +}
    F --> B[Burn stage 1]
    F --> R[Run experiments]
    B --> J{Parallel merge +}
    R --> J
    J --> M[Mission report]
    M --> E2((Mission complete))
```

The diagram is intentionally simple. It gives us enough BPMN vocabulary to learn from: events, a script task, an exclusive gateway, a timer, a business-rule task, parallel work, and end events.

## The local Camunda 8 toolbox

| Component | Job |
| --- | --- |
| Desktop Modeler | Draw BPMN workflows, DMN tables, and forms |
| Zeebe | Execute and coordinate process instances |
| Operate | Inspect paths, variables, incidents, and history |
| Tasklist | Let people complete human tasks (not needed in this first flow) |
| Connectors | Integrate a process with external systems |
| Camunda 8 Run | Bundle a local development cluster |
| c8ctl | Start, deploy, and inspect the local environment from a terminal |

The first version is fully automated. FEEL expressions and a DMN table do the work, so no custom job worker or human task is required yet.

## Prerequisites and setup

Use a supported current Node.js LTS release. Node 24 is a good choice for this tutorial. Check the installation in a new terminal:

```shell
node --version
npm --version
```

Create a working directory and install the Camunda CLI. These commands are the same on macOS, Linux, and a Windows terminal that can run npm:

```shell
mkdir camunda-lab
cd camunda-lab
npm install -g @camunda8/cli
c8ctl --version
c8ctl setup
```

On Windows PowerShell, use `npm.cmd` and `c8ctl.cmd` if script execution policy blocks the generated shims.

The setup wizard should use these choices:

- Local Camunda cluster
- Desktop Modeler
- Example project

The first run downloads the runtime and Modeler, starts the cluster, creates a `rocket-launch` example, and runs it. Give it a few minutes and enough disk space. The terminal output includes the local profile, Operate address, and the process-instance key for the generated example.

Later, the useful lifecycle commands are:

```shell
c8ctl cluster start
c8ctl list profiles
c8ctl list pi --profile local
```

Open `http://localhost:8080/operate` for Operate and `http://localhost:8080/tasklist` for Tasklist. A default local installation may ask for `demo` / `demo`. Those credentials are for local learning only.

If you prefer a manual installation, download Camunda 8 Run and Desktop Modeler from the [Camunda download center](https://docs.camunda.io/downloads/). Start Camunda 8 Run with `./start.sh` on macOS/Linux or `c8run.exe start` on Windows. Stop it with the matching shutdown command when finished.

## Define the process before drawing it

The BPMN file will be `my-rocket-launch.bpmn`, with process ID `my-rocket-launch` and name `My Rocket Launch`. The DMN file will be `my-plot-destination.dmn`, with decision ID `myPlotDestination`.

The process accepts two variables:

```json
{
  "missionName": "Apollo",
  "fuelLevel": 80
}
```

It should produce these values:

| Variable | Meaning |
| --- | --- |
| `systemStatus` | `ALL SYSTEMS GO` or `ABORT` |
| `destination` | Destination returned by the DMN table |
| `fuelAfterBurn` | Original fuel minus 25 |
| `experimentsRun` | Five above 75 fuel, otherwise three |
| `missionResult` | Final success or abort report |

The acceptance rules are the useful part of this exercise:

1. Fuel below 50 follows the abort branch.
2. Fuel of at least 50 follows the launch branch and waits ten seconds.
3. The destination depends on the fuel level.
4. Both parallel branches finish before the report runs.
5. A successful launch and a business-level abort can both end in technical state `COMPLETED`.

That last distinction matters. `COMPLETED` tells us the engine finished the modeled process. It does not, by itself, say that the mission was successful.

## A definition is not an instance

The BPMN model is a **process definition**: the deployed blueprint. Each start creates a **process instance** with its own key, variables, execution path, and timestamps. Several instances can run independently from one definition.

When a changed model is deployed, Camunda can create a new definition version. Existing instances normally continue with the version they started on. Keeping that boundary in mind makes later debugging much less mysterious.

In the [next note](camunda-8-getting-started-model-and-run.md) we will draw the process, add the DMN decision, deploy both resources, and run successful and aborted missions.

References: [c8ctl setup](https://docs.camunda.io/docs/apis-tools/c8ctl/getting-started/), [Camunda 8 Run](https://docs.camunda.io/docs/self-managed/quickstart/developer-quickstart/c8run/install-start/), and [Desktop Modeler](https://docs.camunda.io/docs/components/modeler/desktop-modeler/).
