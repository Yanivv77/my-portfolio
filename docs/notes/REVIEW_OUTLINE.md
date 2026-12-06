# Portfolio review: outline

For a 30–50 minute portfolio review. Show one or two case studies only, the most relevant first (pick it with `APPLY.md`). Every slide has a visual; the talking points go in the presenter notes, not on the slide.

## 0. Before the call

- [ ] Company: [[TODO: company]]. Role: [[TODO: role]]. Interviewers: [[TODO: names and roles]].
- [ ] Lead case study: [[TODO: Siftt / Scout / AI Customer Support]]. Second: [[TODO]].
- [ ] Open the deck, the live site and the lead case study in tabs. Mute notifications.
- [ ] **Rehearse out loud twice**, timing yourself: once alone, once for someone who'll interrupt you.

## 1. Intro (1 minute), one slide: name, role, one photo or the site's hero

Presenter notes:

- "I'm Yaniv, a full-stack developer who ships AI products. 3+ years across frontend, backend and AI."
- "Most recently at Siftt.Ai, where I took an AI underwriting platform from the first investor demo to production."
- Tailor one sentence to them: [[TODO: why this company or role, from the job description]].
- "I'll show you [lead case] because it's closest to [their problem]. Stop me anytime."

## 2. Lead case study (15–20 minutes)

| Slide                | Visual                                 | Presenter notes                                                                       |
| -------------------- | -------------------------------------- | ------------------------------------------------------------------------------------- |
| Title and subtitle   | Key visual (the "movie poster")        | The bottom line in one breath: what it does, for whom, the one number.                |
| The challenge        | The "How might we…" list               | One user challenge, one business challenge. Say why they're hard.                     |
| Before               | Status-quo visual (the manual process) | What people did before; 0→1 or 1→2.                                                   |
| How it came together | Process stages                         | 3–5 stages, plainly. Spend time on the **one thing that broke** and how you fixed it. |
| The system           | Architecture diagram                   | Where the model sits, where code decides, where a person signs off.                   |
| The result           | Two or three product screens           | Caption each with the decision behind it.                                             |
| Impact               | Metrics                                | Only real numbers; say how each was measured.                                         |
| What I learned       | One line plus a visual                 | What you'd do differently, and what transfers to _their_ role.                        |

## 3. Second case study (8–10 minutes, optional)

Use the same slides, compressed to title, challenge, result and impact. Skip it if the first one ran long.

## 4. Backup: deep dive (only if asked)

- Architecture in detail: data flow, contracts (Zod at boundaries), model choice and its trade-off.
- Failure modes: what breaks, how it's detected, what happens then. Use the table from the case study.
- Evals: how changes are checked before they ship.

## 5. Your questions (5 minutes), pick 3

1. What does a great first 90 days look like in this role?
2. Where does AI sit in the product today, and where do you want it in a year?
3. How do you evaluate model changes before they reach users?
4. What's the hardest problem the team is working on right now?
5. How do product, design and engineering split the work on a new feature?

## After

- [ ] Send a thank-you note within 24 hours, linking the case study you showed.
- [ ] Add what they asked that you couldn't answer well to `FEEDBACK.md`.
