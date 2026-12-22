---
title: 'Camunda 8: add human approval with a User Task'
date: '2026-12-22'
summary: Add a human review to the rocket-launch workflow with a form, an approval gateway, and three testable outcomes.
tags: [BPMN, 'Camunda 8', 'Getting started']
published: true
format: 'BPMN · Camunda 8 · Getting started'
featured: false
---

Our [rocket-launch workflow](camunda-8-getting-started-model-and-run.md) checks fuel and launches automatically. Now let's add a person to the loop: before a launch goes ahead, a reviewer must approve or reject it.

A **User Task** pauses a process instance until a person completes the task. A form captures their decision, and an exclusive gateway chooses what happens next. This walkthrough targets Camunda 8.10 and Desktop Modeler 5.54; labels may vary across versions.

## The journey

```mermaid
flowchart LR
    S((Start)) --> P[Pre-flight check]
    P --> F{Fuel sufficient?}
    F -->|No: default| A[Abort mission]
    A --> AE((Mission scrubbed))
    F -->|Yes| U[Review mission: User Task]
    U --> G{Launch approved?}
    G -->|Yes| T((Countdown))
    G -->|No: default| R[Reject mission]
    R --> RE((Mission rejected))
    T --> D[Destination and parallel tasks]
    D --> M[Mission report]
    M --> E((Mission complete))
```

The fuel check happens first. Only a mission with sufficient fuel reaches the review. The reviewer can approve the launch or reject it; the process records a different outcome for each path.

## 1. Prepare a separate process

Open `my-rocket-launch.bpmn` from the earlier lesson and use **File → Save As** to create `mission-approval.bpmn`. Click the empty canvas and set the process name to `Mission Approval` and the process ID to `mission-approval`. Enable **Executable** if shown.

This creates a new process definition; each time you start it, Camunda creates a separate process instance with its own variables and instance key.

## 2. Insert the User Task

On the GO branch between the fuel gateway and the countdown:

1. Remove the existing arrow to the timer and insert a task named `Review mission`.
2. Change its type to **User Task** using the wrench or replace menu. If prompted, select **Camunda user task**.
3. Connect the fuel gateway to the User Task. Set the new GO flow's condition to:

   ```feel
   systemStatus = "ALL SYSTEMS GO"
   ```

4. Keep the fuel gateway's abort flow as the default. For now, connect the User Task to the countdown; we will add an approval gateway shortly.

Once the instance reaches `Review mission`, it waits for someone to complete the task. [Camunda: User tasks](https://docs.camunda.io/docs/components/modeler/bpmn/user-tasks/)

## 3. Create and link a form

In Desktop Modeler, choose **File → New File → Form (Camunda 8)**. Save the file as `mission-review.form`. Select the empty form canvas and set its **form ID** to `mission-review`.

Add these fields:

| Field | Label | Key | Configuration |
| --- | --- | --- | --- |
| Checkbox | Approve this mission | `launchApproved` | Required off; default `false` if available |
| Text area | Reviewer comments | `reviewerComments` | Optional |

Add a Text component with the instruction: “Check to approve. Leave unchecked to reject.” Leaving the checkbox optional allows the reviewer to submit a rejection.

The field **key** is the variable name submitted with the form. The approval field should produce a Boolean, not the string `"true"` or `"false"`. Check the actual submitted value when testing; a default rejection path also covers a missing value.

Return to `mission-approval.bpmn`, select `Review mission`, and open **Form** in the properties panel. Choose **Camunda Form** and enter the form ID `mission-review`. The form ID links the task to the form; the filename used for deployment can differ. Save both files. [Camunda: Forms in Desktop Modeler](https://docs.camunda.io/docs/components/modeler/desktop-modeler/utilize-forms/)

## 4. Route the decision

Replace the temporary arrow from `Review mission` to the countdown with an **Exclusive Gateway** named `Launch approved?`.

- Connect the approved flow to the countdown and give it this FEEL condition:

  ```feel
  launchApproved = true
  ```

- Add a second flow to a Script Task named `Reject mission`. Mark this flow as the **default** and leave its condition empty.
- In `Reject mission`, set the result variable to `missionResult` and use:

  ```feel
  "Mission " + missionName + " rejected by reviewer"
  ```

- Add an End Event named `Mission rejected` after the rejection task.

The comparison returns a Boolean directly. In Modeler, enter the expression body and avoid typing an extra equals-sign prefix if the editor already supplies it.

## 5. Understand the variables

| Variable | Set by | Used for |
| --- | --- | --- |
| `missionName`, `fuelLevel` | Start payload | Fuel check and reports |
| `systemStatus` | Pre-flight Script Task | Fuel gateway |
| `launchApproved` | Review form checkbox | Approval gateway |
| `reviewerComments` | Review form text area | Review and inspection |
| `missionResult` | Outcome Script Task | Business outcome |

The reviewer supplies the form values when completing the task. The gateway reads `launchApproved` and chooses a path; completing the task is what lets the process continue.

## 6. Deploy the resources and start a mission

From the directory containing your BPMN, form, and DMN files, start the local cluster and deploy all three:

```shell
c8ctl cluster start
c8ctl deploy mission-approval.bpmn mission-review.form my-plot-destination.dmn --profile local
```

These names follow the earlier lesson. If you use different filenames, substitute the actual filenames. The BPMN Business Rule Task's called decision ID must match the decision element inside the deployed DMN file: the earlier lesson uses `myPlotDestination`.

Start a mission in Bash or Zsh:

```bash
c8ctl create pi --id mission-approval --profile local \
  --variables '{"missionName":"Apollo","fuelLevel":80}'
```

On PowerShell, use a JSON file to avoid quoting issues:

```powershell
'{"missionName":"Apollo","fuelLevel":80}' | Set-Content -Encoding ascii mission.json
c8ctl create pi --id mission-approval --profile local --variables '@mission.json'
```

Keep the returned process instance key. The instance should wait at `Review mission` until the task is completed.

## 7. Review in Tasklist

Open `http://localhost:8080/tasklist`. In a default local learning setup, sign in with `demo` / `demo` if prompted. Find `Review mission`, clear filters if needed, and assign it to yourself if the interface requires assignment.

Check the box to approve, or leave it unchecked to reject. Add a comment and complete the task. Available controls depend on task state and permissions. [Camunda: Using Tasklist](https://docs.camunda.io/docs/components/tasklist/userguide/using-tasklist/)

## 8. Test and inspect the outcomes

Start a fresh instance for each scenario:

| Fuel | Review action | Expected path |
| --- | --- | --- |
| 80 | Approve | Countdown → destination → parallel tasks → mission report |
| 80 | Reject | Reject mission → Mission rejected |
| 30 | None | Abort mission → Mission scrubbed |

After approval, allow about ten seconds for the countdown. Open `http://localhost:8080/operate`, find the instance, and inspect its path and **Variables**. Include completed instances in the filters if necessary.

For a rejection, you should see a result similar to:

```json
{
  "missionName": "Apollo",
  "fuelLevel": 80,
  "launchApproved": false,
  "reviewerComments": "Mission requires another safety review",
  "missionResult": "Mission Apollo rejected by reviewer"
}
```

Both approval and rejection can end in technical state `COMPLETED`: inspect the path and `missionResult` to understand the business outcome.

## If something does not work

- **The form does not appear:** deploy the `.form` file and check that its form ID matches the User Task's form reference.
- **Rejection cannot be submitted:** make sure the checkbox is not required, and inspect the submitted Boolean.
- **Every review proceeds to launch:** check that the approval gateway follows the User Task and its rejection flow is the default.
- **The decision cannot be found:** check the called decision ID and deploy the matching DMN resource.
- **A model change seems ignored:** deploy the updated resources and start a new instance; existing instances normally continue with their original process version.

This is a learning exercise: run all three scenarios in your own local cluster and inspect the results before treating them as verified outcomes.
