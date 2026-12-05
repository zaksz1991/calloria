# Agent Desk mobile acceptance — v8.15.0

## Supported flow

1. Staff signs in using the existing restricted Supabase Auth staff access.
2. Agent reads the interaction queue and filters by department, status and channel.
3. Agent selects a work item; the work item becomes the primary mobile panel.
4. Agent reviews ownership, department, platform, CRM reference, case reference and SLA metadata.
5. Agent uses the existing work controls to claim, start, hold, resume, escalate or enter after-contact work, subject to the server response and existing permission rules.
6. Agent searches the existing RuffNeck catalogue and opens its owning platform when needed.
7. Agent records the permitted disposition and service outcome in after-contact work.
8. Agent reviews system activity history and returns to the queue for the next item.

## Layout acceptance

- At 320, 360, 390 and 430 CSS-pixel portrait widths, there is no document-level horizontal overflow.
- Queue cards form a horizontal swipe strip with visible priority, status, subject, work reference and SLA metadata.
- Department, status and channel selectors remain labelled and touch-accessible.
- Once selected, the interaction panel is moved above the queue; a visible “Back to interaction queue” button restores queue access.
- Interaction metadata, summary, ownership and work controls remain readable and within the viewport width.
- Wrap-up disposition, outcome summary and submit control stack vertically; form controls use 16px text to avoid iOS input zoom.
- Knowledge search, reference cards, quick links and safety boundary remain available below the main work item.
- At landscape phone and tablet widths, the same task hierarchy remains usable.
- Above 1024px, the existing three-column Agent Desk layout is retained.

## Functional boundaries

This release is a layout/navigation layer. It does not create or simulate a real telephone call. It does not send email, WhatsApp, social or live-chat messages. It does not modify authentication, Supabase API calls, queue ordering, assignment, status transitions, SLA rules, CRM linking, case linking, dispositions, or audit events. The existing dedicated provider inboxes and Voice Operations remain the channels for live provider communication.

## Physical-device acceptance still required

Run through sign-in, item selection, claim/start/hold/resume/escalate, wrap-up submit, queue return, knowledge search and sign-out on an actual Android phone and iPhone. Automated Chromium fixture results do not establish physical-device compatibility.
