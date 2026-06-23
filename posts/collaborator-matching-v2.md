---
title: Collaborator matching, v2
date: MAY 2026
category: PRODUCT
categoryColor: '#15479e'
---

The first version of collaborator matching was simple. You told us what you were building, we showed you people with overlapping skills. It worked, roughly. But "roughly" is not the bar we set for ourselves, so we rebuilt it.

Version two is live for all beta users as of today.

## What was wrong with v1

The core problem was signal quality. We were matching on stated skills — what people said they were good at in their profiles. Stated skills are a weak signal. People overstate, understate, and describe the same thing twelve different ways.

The result: matches that looked good on paper but led to awkward first conversations and low conversion. You'd be matched with someone who listed "product design" but meant a different thing by it than you did. The intro would happen and then nothing.

We needed better signals.

## What v2 uses instead

Three things, weighted differently depending on context.

**Project history.** What you've actually worked on — not what you said you're good at. If you've shipped two data tools, that's a stronger signal than listing "Python" in a skills box. We built a lightweight project history feature into the beta specifically to feed this.

**Collaboration style.** We watch how people move through the platform. How fast do they respond to intros? Do they push updates frequently? Do their projects reach completion or stall? This isn't surveillance — it's the same inference a good colleague makes about you over six months, compressed into a signal we can act on.

**Timezone and cadence compatibility.** We used to ignore this. We don't anymore. A team with a twelve-hour gap can work, but it requires specific habits. We now surface this explicitly in match previews and only create high-gap matches when both parties opt in.

## The results so far

We ran v2 alongside v1 for three weeks before switching fully. Here's what we saw:

- First-conversation rate up 34%
- Projects reaching the "week two" mark up 41%
- Match rejections down significantly (people were accepting intros they'd have previously ignored)

One number we're most focused on: teams that reach a shipped product. That's still a long pipeline and we don't have conclusive data yet. But the early indicators are better.

## What's still missing

Matching across language isn't solved. We have members who'd be great collaborators but who share no common working language. We're not going to pretend that's easy to fix. It's on the roadmap but it's hard.

Interest matching — the early spark of "I want to build that too" — is something we want to get better at. Right now we match on skills and compatibility. Matching on shared intellectual excitement is harder to operationalize. We're thinking about it.

V2 is live. Tell us what you think.
