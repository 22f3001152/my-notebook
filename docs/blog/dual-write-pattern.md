---
title: 'Dual writes: a simple idea with a consistency cost'
date: '2026-12-18'
summary: When writing to two systems is acceptable, what can go wrong, and how outbox processing helps as volume grows.
tags: [Architecture]
published: true
format: Architecture note
featured: true
---
A dual write happens when one business action writes to two different systems. For example, saving an order in a database and publishing an event so another service can act on it.

Saving the order and then sending the event sounds straightforward. Partial failure is the hard part.

## When would I choose it?

I would consider direct dual writes when temporary differences are acceptable and repair is practical. A search index is one example, provided it can be rebuilt or reconciled from the primary database.

The important question is: **if only one write succeeds, can the business safely wait for recovery?** Low traffic alone does not make the approach safe.

## What can go wrong?

The order might be saved, but the application crashes before sending its event. Downstream services never hear about it. Reversing the writes only changes which inconsistency is possible.

There are other costs:

- **Uncertain outcomes:** a timeout does not tell you whether the remote write completed.
- **Duplicates:** retrying can repeat an operation that already succeeded.
- **Latency and availability:** waiting for both systems ties the request to both dependencies.
- **Ordering:** concurrent updates can reach the second system in a different order.

Retries help with temporary failures. They do not make two independent writes one atomic operation.

## What changes with volume and scale?

When losing an event is unacceptable, I would start with a **transactional outbox**: save the business change and a pending event in the same database transaction. A background worker publishes committed events and retries failures.

As traffic grows:

- Process work asynchronously, using bounded batches and queues to absorb bursts.
- Make consumers **idempotent**—processing the same event again must not repeat its business effect.
- Preserve ordering where it matters, such as updates to the same order, while processing unrelated orders in parallel.
- Monitor backlog age, retry failures, and reconcile differences. A growing queue needs attention, not just more retries.

Change data capture (CDC) is another option: read committed database changes from its change stream instead of issuing the second write in the request. It still needs reliable processing, duplicate handling, and monitoring.

Decide the consistency and recovery requirements first. Direct dual writes need a repair plan; critical business flows need a durable handoff.

Further reading: [AWS on transactional outbox and CDC](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html) and [Chris Richardson on outbox delivery and duplicates](https://microservices.io/patterns/data/transactional-outbox.html).
