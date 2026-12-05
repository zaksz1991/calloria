# CALLORIA

**Contact Centre Career & Operations Simulator**  
Every Call. Every Customer. Every Career.

CALLORIA is RuffNeck Entertainment's multi-industry contact-centre career and operations simulator. It combines a 3D workplace, recruitment and practical assessment, role training, customer-facing work simulations, operational tools and career progression.

**Source release target:** v8.17.6  
**Production website:** https://calloria.vercel.app  
**Runtime:** Node.js 22.x · Vite · Three.js · Supabase JS

A source release number is not proof of a successful production deployment. Production status is established only after the automated checks, build, asset audit and deployment have completed successfully.

## What CALLORIA provides

### Career entry and training

- Guest-first access; registration is not required to begin the public experience.
- Candidate recruitment and aptitude assessment.
- Practical customer-service and call-handling assessment.
- Recruitment decision and simulated employment progression.
- Role-based learning, product knowledge, CRM practice, call shadowing and supervised work.

### Customer operations simulation

- Inbound voice and outbound campaign workflows.
- Email, live-chat, social and messaging workspaces.
- Customer profiles, interaction history, CRM cases and follow-up.
- Knowledge base, callback commitments and agent handover.
- Customer behaviour practice, quality review and supervisor escalation.

### Operations and career management

- Queue and routing controls.
- Supervisor and customer-promise control workspaces.
- Quality assurance, performance and career progression.
- Workforce intelligence and organisation administration.
- A 3D contact-centre environment with staff, office and workstation assets.

The exact availability of each module depends on the active release, role permissions and configured services.

## Application areas

The Vite build currently defines separate entry points for the main simulator, Customer Care, Case Desk, Customer 360, Agent Desk, Workforce, Performance, Sales Desk, Support Router, Routing Control, Voice Simulator, WhatsApp Inbox, Email Inbox, Live Chat Inbox, Social Inbox, Voice Console, SMS Inbox, Operations Intelligence, Knowledge Operations and Asset Inspector. The CALLORIA chat widget is built as a separate output entry.

## Simulation and integration boundaries

A CALLORIA screen or workflow does not, by itself, prove that an external service is connected. Synthetic interactions are simulations. Real telephony, production dialling, WhatsApp/email/social provider delivery, SMS sending, enterprise integrations and live multi-agent operations require their own provider accounts, credentials, approved configurations, data-protection controls and end-to-end verification.

Never describe a simulated channel as a live customer channel. Never enter real customer credentials, payment secrets, PINs, passwords or one-time codes into training scenarios.

## Development

Use Node.js 22.x, matching the repository's declared engine and `.nvmrc` pin.

1. Install dependencies with `npm install`.
2. Start the local development server with `npm run dev`.
3. Run the source and navigation checks with `npm run check`.
4. Run the repository regression suite with `npm test`.
5. Create the production bundle with `npm run build`.

The build hooks also run the repository preflight, navigation-integrity, V8 integration and post-build artifact audits. Do not bypass these checks to force a release.

## Configuration and security

- Keep secrets in the hosting provider's server-side environment or Supabase Edge Function secrets.
- Never put service-role credentials, provider API keys or privileged secrets in browser-visible `VITE_` variables.
- Keep guest/local simulation data separate from authenticated organisation records.
- Review Supabase row-level security, tenant boundaries, authentication and role permissions before onboarding a paying organisation.
- Do not commit `.env` files, access tokens or customer data.

## Release acceptance

A release is ready to be considered for production only after all of the following are recorded:

- `npm run check` passes.
- `npm test` passes without skipped or quarantined failures.
- `npm run build` and the post-build asset audit pass.
- Required GLB models and application entry points are present in `dist`.
- Browser walkthroughs cover recruitment, employment, an active shift, digital/voice operations, CRM, supervisor workflows and account boundaries.
- Responsive checks cover supported phones, tablets and desktop widths.
- Physical-device checks confirm touch controls, viewport sizing, safe areas, keyboard and screen-reader behaviour.
- Production deployment succeeds and the live site is smoke-tested.
- Customer-facing terms, privacy notices, support route, service scope and provider-integration status are accurate.

## Current focused change

v8.17.6 improves the main simulator's phone navigation. Five high-frequency destinations remain in the bottom dock; all other current destinations remain available in a grouped More sheet. The desktop sidebar, existing route identifiers and business workflows are preserved.

See `CHANGELOG-v8.17.6.md`, `VERIFICATION-v8.17.6.md` and `INSTALL-GITHUB-v8.17.6.md` for the exact scope and verification boundary.
