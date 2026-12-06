# CALLORIA

**Every Call. Every Customer. Every Career.**  
A browser-based 3D contact-centre career and operations simulator by RuffNeck Entertainment.

**Live experience:** [calloria.vercel.app](https://calloria.vercel.app)  
**Source repository:** [zaksz1991/calloria](https://github.com/zaksz1991/calloria)

CALLORIA lets people explore a simulated contact-centre workplace, complete a career-entry journey, practise customer-service decisions and learn how customer operations are organised. It is designed for learners, job seekers, customer-service practitioners, trainers and people curious about contact-centre work.

> **Important product boundary:** The public experience is a simulation. It does not place real telephone calls or process real customer interactions. Use fictional or synthetic information only. Do not enter real customer records, payment data, passwords, PINs, one-time codes or confidential business information.

## What players can do

- Enter and explore a 3D contact-centre environment.
- Use the career-entry and recruitment journey before starting agent operations.
- Practise simulated customer conversations and service decisions.
- Explore simulated inbound, outbound and digital-support workflows.
- Work with learning and knowledge content, cases, customer context and after-contact records in the simulation.
- Explore performance, career progression, quality review, supervisor support, customer-promise controls, workforce and organisation workspaces.
- Start as a guest without creating an account. Guest progress is retained on the current device/browser. Optional account and cloud features are presented only where the experience requires them and may depend on service configuration.

The exact screens and available actions depend on the current published build, selected role and account permissions. The presence of a screen does not mean that an external provider, telephony carrier, email service, messaging network or CRM has been connected.

## Simulation versus live services

| Area | What CALLORIA provides | What must not be assumed |
|---|---|---|
| 3D workplace | Interactive browser-based workplace simulation | A physical office, live employee presence or actual workplace access |
| Recruitment and career | Simulated application, assessment and career progression | A real job application, employer decision, accreditation or job guarantee |
| Voice and telephony | Simulated voice/customer scenarios and practice | A real phone call, PBX, SIP trunk, carrier or production dialler |
| Email, chat, social and messaging | Simulated digital interaction workflows; some deployments may expose separately configured service connections | That a channel is connected, monitored or delivering messages merely because its screen exists |
| CRM and cases | Simulated customer context, notes, dispositions and case workflows | A production customer database or system of record |
| Supervisor, QA and workforce | Learning and operational-workflow simulations; separate authenticated workspaces may be available | A validated payroll, HRIS, workforce attendance or regulated quality system |
| Statistics | Statistics shown by the interface when the configured source responds | Guaranteed real-time, complete or independently audited audience figures |
| Account and cloud save | Optional account-dependent capabilities where enabled | That every guest action is synced, backed up or recoverable across devices |

Where an environment explicitly enables a provider integration, its status, permitted actions, consent requirements and operational limits must be confirmed in that environment's configuration and runbook before use.

## Getting started

1. Open [CALLORIA](https://calloria.vercel.app) in a current desktop or mobile browser.
2. Allow the 3D workplace to load. On devices with limited graphics capability, use the available lightweight option where shown.
3. Start as a guest. Account creation is not required for the basic guest experience.
4. Explore the workplace and use the on-screen controls. Desktop controls include **W/A/S/D** to move, **Shift** to run, mouse drag to look and **E** to interact. On touch devices, use the on-screen movement and interaction controls.
5. Follow the career-entry journey before attempting agent operations.
6. Treat all customer profiles, contact histories and scenarios as fictional training material.

Guest progress is stored on the current device/browser. Clearing browser storage, using a private browsing session or changing devices can remove or separate that progress. Do not regard guest storage as a backup.

## Device and browser guidance

CALLORIA is a browser application with an interactive 3D environment. Use an up-to-date browser with WebGL enabled. For a better experience:

- Keep the browser and operating system updated.
- Close other graphics-heavy tabs and applications if rendering is slow.
- Use a stable internet connection for initial page and asset loading.
- On mobile, use a recent device and test touch controls in the actual browser you intend to use.
- Avoid relying on a narrow viewport or browser zoom that obscures the controls.

The public release has not been independently certified across every device, browser, assistive technology or network condition. Refer to the release-readiness record before making a formal compatibility claim.

## Privacy and safe use

- Use fictional names, telephone numbers, email addresses, account references and case details in every simulation.
- Never submit real payment-card details, bank credentials, passwords, PINs, one-time passwords or identity documents.
- Guest progress and anonymous play statistics are described in the public interface. Review the in-product privacy information and any account-specific notice before enabling optional account/cloud features.
- Do not use CALLORIA as a production contact-centre system, customer database, employment screening service or record of regulated customer interactions unless that specific deployment has separately completed the required legal, security and operational approvals.

## Commercial and training boundaries

CALLORIA is a practice and learning product. Completion of an exercise does not certify professional competence, confer an industry qualification, guarantee employment or replace formal employer training, supervision or regulatory requirements. Organisations using CALLORIA for training should define their own learning outcomes, trainer oversight and assessment criteria.

The product may display RuffNeck products, guidance or approved sponsorship placements. A placement is promotional content, not an endorsement by the player or a claim that the advertised service is suitable for every user.

## Support and enquiries

Use the **Customer Care** link in the application for product questions, access enquiries and service requests. Do not include sensitive credentials or real customer data in support messages.

## Repository and engineering

CALLORIA is a Vite-based multi-page application. The current repository manifest pins Node.js to `22.x`, Vite to `6.4.5`, Three.js to `0.170.0` and `@supabase/supabase-js` to `2.119.0`.

Typical validation commands in the repository:

```bash
npm install
npm test
npm run check
npm run build
```

The install and build lifecycle includes repository-specific preflight and audit scripts. Keep those scripts and their required npm script contracts intact. A successful local test or Vite build alone does not establish that GitHub Actions, Vercel deployment, Supabase configuration, external providers or physical-device acceptance have passed.

Before changing production, review:

- [`docs/PRODUCT-CAPABILITY-BOUNDARIES.md`](docs/PRODUCT-CAPABILITY-BOUNDARIES.md)
- [`docs/COMMERCIAL-RELEASE-OPERATIONS.md`](docs/COMMERCIAL-RELEASE-OPERATIONS.md)
- [`ASSET_GAP_REPORT.md`](ASSET_GAP_REPORT.md)
- [`CC0-ASSET-PROVENANCE.md`](CC0-ASSET-PROVENANCE.md)
- [`docs/ASSET-REGISTER.csv`](docs/ASSET-REGISTER.csv)
- [`docs/ASSET-RELEASE-CHECKLIST.md`](docs/ASSET-RELEASE-CHECKLIST.md)
- [`docs/PRODUCTION-HTTP-SMOKE.md`](docs/PRODUCTION-HTTP-SMOKE.md)
- [`docs/legal/PRIVACY-NOTICE-DRAFT.md`](docs/legal/PRIVACY-NOTICE-DRAFT.md)
- [`docs/legal/TERMS-OF-USE-DRAFT.md`](docs/legal/TERMS-OF-USE-DRAFT.md)

## Release status

The repository release manifest declares application source identity **v8.20.10** and certification state **PRE-CERTIFICATION**. The existing homepage currently displays **v8.19.5** until the one-line release-label update specified in `INDEX-RELEASE-LABEL.patch` is applied. The production HTTP smoke workflow fails closed until the deployed homepage label and `/calloria-release.json` match the source manifest.

Package number **v8.20.16** identifies this release-readiness integration bundle; it does not claim a new gameplay runtime. The application release identity remains v8.20.10 until a separately verified runtime release is approved.

**Commercial certification status: not yet established.** It requires a successful full regression run, successful source and production artifact audits, confirmation of the Vercel deployment commit, browser/device acceptance, security and privacy review, and documented approval by the release owner. Privacy and terms files under `docs/legal/` remain drafts until the publication blockers are closed and approved. See the commercial release operations guide for the evidence required.
