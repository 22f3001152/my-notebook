---
title: 'Camunda 8 getting started: model and run the rocket launch'
date: '2026-12-18'
summary: Model a BPMN flow with FEEL and DMN, deploy it locally, and test both the launch and abort paths.
tags: [BPMN, 'Camunda 8', 'Getting started']
published: true
format: 'BPMN · Camunda 8 · Getting started'
featured: false
---

The [first note](camunda-8-getting-started-local-setup.md) set up the local lab and defined the rules. This one turns those rules into two executable resources: a BPMN process and a DMN decision table.

## Build the BPMN process

Open Desktop Modeler and create a **Camunda 8 BPMN diagram**. Save it as `my-rocket-launch.bpmn`, name the process `My Rocket Launch`, set its ID to `my-rocket-launch`, and enable **Executable** if the option is present.

The finished flow looks like this:

```mermaid
flowchart LR
    S((Start)) --> P[Pre-flight check\nFEEL]
    P --> X{Systems go?}
    X -->|GO| T((Countdown\nPT10S))
    X -->|Default| A[Abort mission\nFEEL]
    A --> EA((Mission scrubbed))
    T --> D[Plot destination\nDMN]
    D --> F{Parallel split}
    F --> B[Burn stage 1]
    F --> R[Run experiments]
    B --> J{Parallel merge}
    R --> J
    J --> M[Mission report\nFEEL]
    M --> E((Mission complete))
```

Start with a none start event and append a task named **Pre-flight check**. Change it to a Script Task using FEEL and set its result variable to `systemStatus`:

```feel
if fuelLevel >= 50 then "ALL SYSTEMS GO" else "ABORT"
```

Append an **Exclusive Gateway** named **Systems go?**. An exclusive gateway chooses one outgoing path. Name the GO sequence flow `GO` and give it this condition:

```feel
systemStatus = "ALL SYSTEMS GO"
```

On the GO branch, append a timer intermediate catch event named **Countdown T-10**. Choose a duration timer and enter `PT10S`. This is an ISO 8601 duration: the process records the timer and waits ten seconds.

On the other branch, append a Script Task named **Abort mission**. Set its result variable to `missionResult`:

```feel
"Mission " + missionName + " scrubbed — not enough fuel (" + string(fuelLevel) + "%)"
```

Name this flow `NO-GO`, mark it as the gateway's **Default Flow**, and leave its condition empty. Finish the branch with an End Event named **Mission scrubbed**.

## Add the decision and parallel work

After the countdown, append a **Business Rule Task** named **Plot destination**. Configure it to call the DMN decision `myPlotDestination` and store the result in `destination`.

Append a **Parallel Gateway** named **Parallel split** and two Script Tasks:

| Task | FEEL expression | Result variable |
| --- | --- | --- |
| Burn stage 1 | `fuelLevel - 25` | `fuelAfterBurn` |
| Run experiments | `if fuelLevel > 75 then 5 else 3` | `experimentsRun` |

Connect both tasks to one **Parallel Gateway** named **Parallel merge**. The merge waits for both incoming branches. Append a Script Task named **Mission report**, using `missionResult` as its result variable:

```feel
"Crew " + missionName + " reached " + destination + "! Fuel: " + string(fuelAfterBurn) + "%. Experiments: " + string(experimentsRun)
```

Finish with an End Event named **Mission complete**. Before deploying, check that both branches have end events, the GO flow has a condition, the NO-GO flow is the default, and both parallel tasks join the same merge gateway.

## Create the DMN table

Create a Camunda 8 DMN diagram and save it as `my-plot-destination.dmn`. Set the **decision element** (not only the diagram) to name `Plot destination` and ID `myPlotDestination`.

Use one input column and one output column:

| Column | Expression / name | Type |
| --- | --- | --- |
| Fuel level | `fuelLevel` | number |
| Destination | `destination` | string |

Set the hit policy to **First** and add these rules in order:

| Fuel level | Destination |
| --- | --- |
| `>= 90` | `"Venus"` |
| `>= 75` | `"Mars"` |
| `>= 50` | `"Moon"` |
| `< 50` | `"Earth"` |

The rules overlap, so order matters. At 95, the first matching row returns Venus. The Earth row documents the decision boundary, although the BPMN gateway aborts below 50 before it reaches this task.

## Deploy and run both paths

With the local cluster running, deploy the BPMN and DMN resources together:

```shell
c8ctl cluster start
c8ctl deploy my-rocket-launch.bpmn my-plot-destination.dmn --profile local
c8ctl list pd --id my-rocket-launch --profile local
```

Start a successful mission and wait for its variables:

```shell
c8ctl create pi --id my-rocket-launch --profile local \
  --variables '{"missionName":"Apollo","fuelLevel":80}' \
  --awaitCompletion --fetchVariables --requestTimeout 30000
```

The result should include `destination: "Mars"`, `fuelAfterBurn: 55`, `experimentsRun: 5`, and:

```text
Crew Apollo reached Mars! Fuel: 55%. Experiments: 5
```

Now test the business abort:

```shell
c8ctl create pi --id my-rocket-launch --profile local \
  --variables '{"missionName":"Icarus","fuelLevel":30}' \
  --awaitCompletion --fetchVariables --requestTimeout 30000
```

The expected report is:

```text
Mission Icarus scrubbed — not enough fuel (30%)
```

Useful boundary checks are 49 (abort), 50 (Moon, 25 fuel after burn), 75 (Mars, three experiments), 80 (Mars, five experiments), and 95 (Venus, five experiments).

## Inspect, debug, and stop

Use the CLI to list completed instances and inspect one by key:

```shell
c8ctl list pi --id my-rocket-launch --state COMPLETED --profile local
c8ctl get process-instance PROCESS_INSTANCE_KEY --profile local
```

In Operate, include completed instances, open **My Rocket Launch**, and inspect the executed path, variables, and evaluated decision. A completed abort is still a healthy technical completion; the `missionResult` and path explain its business outcome.

If a deployment reports a FEEL parse error at the first equals sign, remove the extra equals sign from Modeler's expression field. If the process waits at the merge, confirm both branches point to the same parallel gateway. If a DMN decision is missing, verify the decision element's ID—not just the diagram ID—is exactly `myPlotDestination`.

For a deliberate incident exercise, temporarily change the report expression to `1 / 0`, deploy, and inspect the failed task in Operate. Restore the expression and start a fresh instance; a new deployment normally does not change the definition version used by an existing instance.

When finished:

```shell
c8ctl cluster stop
```

References: [BPMN modeling](https://docs.camunda.io/docs/components/modeler/bpmn/), [DMN modeling](https://docs.camunda.io/docs/components/modeler/dmn/), and [Camunda CLI](https://docs.camunda.io/docs/apis-tools/c8ctl/getting-started/).
