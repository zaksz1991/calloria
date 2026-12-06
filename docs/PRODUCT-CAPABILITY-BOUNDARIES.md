# CALLORIA product capability and claims boundaries

**Purpose:** Give users, trainers, partners and sales/support personnel a consistent description of what CALLORIA is and is not. This document is a disclosure register, not a certification or legal opinion.

## Product definition

CALLORIA is a browser-based contact-centre career and operations simulator. It presents an interactive 3D workplace and simulated customer-service and workforce workflows for learning and exploration.

## Capability classification

| Capability | Publicly evidenced | Commercial wording allowed | Do not claim without separate evidence |
|---|---|---|---|
| 3D workplace exploration | Public home page exposes an interactive 3D workplace and controls | "Explore an interactive simulated contact-centre workplace" | Photorealistic production-grade 3D, all GLB assets fully animated, identical performance on all devices |
| Career entry | Public page describes a career-entry application journey and says recruitment precedes agent operations | "Experience a simulated recruitment and career-entry journey" | Real recruitment, employer endorsement, job placement, guaranteed hiring or accredited assessment |
| Customer operations | Public interface identifies the environment as a simulation and explicitly says no real customer data or calls | "Practise simulated customer-service operations" | Live contact-centre operations or handling live customer calls |
| Voice and digital channels | Repository contains channel, customer-behaviour, queue and inbox modules | "Explore simulated voice and digital support workflows" | Connected telephony, carrier-grade dialling, email delivery, WhatsApp/SMS/social delivery or provider uptime without provider-specific live evidence |
| CRM and case handling | Repository navigation exposes Cases/Customer 360 and other operational areas | "Practise case documentation and customer-context workflows" | Production CRM/system-of-record status or use with personal data |
| QA and supervision | Repository navigation exposes Quality Assurance, Supervisor and Promise Control areas | "Explore quality-review and supervisor workflows" | Certified QA methodology, actual supervisor oversight or legally binding service promises |
| Workforce | Repository contains workforce history, backup, handover, health and recovery checks | "Explore workforce planning and continuity workflows" | Payroll accuracy, statutory attendance, HR compliance or tested disaster recovery until operational evidence exists |
| Organisation/cloud | Optional account and organisation features exist in the application architecture | "Use account-dependent organisation features where enabled" | Universal cloud sync, backup, multi-region resilience or tenant isolation certification without independent tests |
| Statistics | Home page includes live-stat display placeholders | "Statistics may appear when the configured source is available" | Audited, complete, real-time audience metrics unless the source and calculation are documented |
| Security/privacy | Source contains security and data-boundary controls; review remains pending | Describe only specific controls that have been inspected and tested | SOC 2, ISO 27001, NDPA/GDPR compliance certification, penetration-test clearance or zero-risk claims |

## Required customer-facing disclosures

1. The main experience is simulated and does not place real calls or process real customer interactions.
2. Users must only use fictional/synthetic customer information in exercises.
3. Guest progress is local to the device/browser and is not a backup.
4. Optional accounts and cloud features require their own configuration and do not imply that all guest activity is synchronised.
5. An inbox or channel view does not prove that an external provider is connected.
6. Completion of a simulation is not a professional qualification or job guarantee.
7. Compatibility, uptime, support response times and service levels must not be promised until measured and formally approved.

## Evidence required before changing a claim to "live"

For each externally connected capability, retain:

- Provider/product name and account owner.
- Production endpoint and environment (never store secrets in this evidence file).
- Scope/permission inventory and approved data flows.
- Successful end-to-end test with synthetic data.
- Consent, opt-out, suppression, retention and deletion test evidence where applicable.
- Failure, retry, idempotency and escalation behaviour.
- Monitoring and operational owner.
- Date, build/commit, test record and approver.

No claim may be upgraded based only on a source file, mock screen, local unit test or successful frontend build.
