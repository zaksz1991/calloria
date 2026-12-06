# CALLORIA Privacy Notice — Working Draft

**Status:** DRAFT — OWNER AND LEGAL REVIEW REQUIRED  
**Proposed service:** CALLORIA, operated by RuffNeck Entertainment  
**Website:** https://calloria.vercel.app/  
**Draft date:** 6 December 2026  
**Publication status:** NOT APPROVED FOR PUBLICATION

> This draft is based on publicly observable CALLORIA disclosures and the available project description. It is not a completed data-protection impact assessment, processor audit, or legal opinion. Complete all fields marked **CONFIRM BEFORE PUBLICATION** and reconcile this notice against the actual deployed application, Supabase schema, Vercel project settings, Edge Functions, logging, support workflows and all connected providers.

## 1. Who operates CALLORIA

CALLORIA is a contact-centre career and operations simulator operated by RuffNeck Entertainment.

- **Legal controller name:** CONFIRM BEFORE PUBLICATION — insert the exact registered legal name of the person or entity determining the purposes and means of processing.
- **Registered/principal address:** CONFIRM BEFORE PUBLICATION.
- **Privacy contact:** CONFIRM BEFORE PUBLICATION — nominate a monitored privacy contact mailbox and responsible person. A proposed contact email must be tested and formally approved before it is published.
- **Data Protection Officer:** CONFIRM BEFORE PUBLICATION — determine whether a DPO appointment is required under the NDP Act and GAID, and record the appointed person's details where applicable.

The brand name “RuffNeck Entertainment” must not be substituted for the legal controller identity unless it is the exact legal person/entity that operates the service.

## 2. What CALLORIA does

CALLORIA provides a browser-based simulated contact-centre workplace and career experience. Recruitment activities, assessment scenarios, customer conversations, workstation activity and operational outcomes inside the simulator are simulations. The public product currently states that it does not process real customer calls or real customer records as part of gameplay.

CALLORIA offers guest play. Its public entry page states that guest progress stays on the user's device and that anonymous play statistics use a random browser identifier. Optional account/cloud-save features are presented separately.

## 3. Personal data that may be processed

The table below is a provisional inventory. Confirm the exact data fields against the deployed code, database, logs and provider consoles.

| Context | Provisional data categories | What must be verified |
|---|---|---|
| Guest gameplay | Random browser identifier; gameplay/session events; locally stored progress and preferences | Exact identifiers, event fields, local-storage keys, server-side event fields and retention |
| Optional account/cloud save | Account identifier, email/login data and data needed to synchronise saved progress | Exact Auth fields, profile fields, recovery logs, deletion/export behaviour and backup retention |
| Recruitment and simulation | Candidate answers, assessment results, simulated role/career progression and scenario outcomes | Whether any information is personal data, whether free-text fields are collected, and whether records leave the browser |
| Customer Care/enquiries | Contact details and the content of enquiries/support requests voluntarily submitted | Actual form fields, routing destinations, staff access, attachments (if any), retention and lawful basis |
| Staff/organisation workspaces | Staff identity, organisation membership, role/permission data, workforce plans, audit events and operational records | Exact tables, controller/processor allocation, customer instructions, access controls and retention |
| Technical/security operations | Request metadata, device/browser information, diagnostics and security logs that hosting or service providers may generate | Actual provider logs, fields collected, IP handling, retention and region |
| Sponsorship/marketing | Interaction with clearly labelled sponsor placements, where enabled | Whether campaign tracking or third-party pixels are actually active; do not state that tracking occurs unless verified |

CALLORIA should not request or accept real customer passwords, payment card information, one-time passcodes, bank credentials, or unnecessary special-category data in simulation scenarios. Staff training must use fictional or appropriately anonymised data.

## 4. Why data is used and lawful basis

The final lawful basis must be assigned per processing purpose and data category following a documented assessment. Do not use a blanket “consent” statement for all processing.

| Purpose | Potential basis to assess | Required owner decision |
|---|---|---|
| Provide guest gameplay and save progress locally | Service requested by the user; legitimate interests may apply to essential service operation | Confirm which storage is strictly necessary and how users clear/reset progress |
| Create and operate optional accounts/cloud save | Contract or steps requested before entering a service contract; other bases may apply to security records | Confirm terms, account fields and separate purposes |
| Respond to Customer Care enquiries | Steps requested by the person; contract, legitimate interests or consent depending on the enquiry | Confirm enquiry categories and follow-up choices |
| Maintain security, prevent abuse and diagnose failures | Legitimate interests and/or legal obligations | Document balancing assessment, log fields and retention |
| Measure anonymous gameplay usage | Consent or legitimate interests only where legally appropriate after the actual implementation is reviewed | Confirm exact metrics, whether identifiers are personal data, and whether an opt-out is required |
| Send promotional messages | Consent or another lawful basis only where applicable law permits | Keep marketing consent separate from gameplay/account consent; provide a clear opt-out |

## 5. Local storage, identifiers and analytics

The public entry page states that guest progress remains on the device and that anonymous statistics use a random browser ID. Browser local storage is not the same as a cookie. The product should explain separately:

- which data is stored on the device;
- the name/purpose of the random identifier and whether it can be linked to account data;
- what is sent to CALLORIA servers for aggregate statistics;
- whether cookies, local storage, session storage, pixels or SDKs are used;
- how users clear local progress and any optional analytics choice.

The current homepage also loads Google Fonts from Google's domains. Confirm whether this resource remains enabled and document the relevant third-party request and provider terms. Inventory all other browser-originated requests before this notice is finalised.

## 6. Service providers and recipients

CALLORIA's package declares the Supabase JavaScript client and the site is deployed on Vercel. This establishes that these technologies are in the project stack, but does not by itself establish every data flow, configured region, or processor role.

**CONFIRM BEFORE PUBLICATION:** publish an accurate, current list of the providers that actually receive personal data, their roles, processing locations, relevant sub-processors, contract terms and transfer safeguards. Review at minimum:

- Vercel hosting, deployment and platform logs;
- Supabase authentication, database, storage and Edge Functions, where enabled;
- Google Fonts resource requests, if retained;
- any email, messaging, analytics, monitoring, AI, error-reporting, payment or support provider actually connected.

Do not list a provider as a processor if it does not receive personal data; do not omit an active provider merely because its integration is optional or handled by a third party.

For organisations using CALLORIA staff/workforce features, determine whether RuffNeck Entertainment acts as controller, processor or another role for each dataset. Put the agreed role and processing instructions in a written agreement before customer data is entered.

## 7. International transfers

CONFIRM BEFORE PUBLICATION: identify each service region and support-access location, including the configured Supabase project region, Vercel processing locations, back-up locations and subprocessor access. Assess transfers under sections 41–43 of the NDP Act and the applicable provisions of the GAID 2025. Record the transfer mechanism, adequacy assessment or applicable derogation and any required safeguards. Do not promise that data remains in Nigeria unless infrastructure evidence proves it.

## 8. Retention

Personal data should be retained only for as long as necessary for the stated purpose, subject to legal claims, security, statutory and contractual obligations. CALLORIA must adopt a category-by-category retention schedule before publication.

| Data set | Proposed rule (not a final period) | Confirmed period |
|---|---|---|
| Guest local progress | Until cleared by the user, removed by a reset flow, or browser storage is cleared | CONFIRM |
| Random-ID gameplay statistics | Retain only for the documented analytics purpose; define de-identification and deletion schedule | CONFIRM |
| Account/profile data | While account is active plus a justified post-closure period | CONFIRM |
| Recruitment/assessment records | Define a short, purpose-limited schedule; decide whether failed applications are retained at all | CONFIRM |
| Enquiry/support records | Define by case type and legal/contractual need | CONFIRM |
| Organisation/staff/workforce records | Contract-specific schedule; distinguish active records, audit records and legal holds | CONFIRM |
| Security/hosting logs | Use provider configuration and security requirements; do not assume the provider default is the organisation's policy | CONFIRM |
| Backups | Record backup rotation, expiry and restore controls | CONFIRM |

## 9. Security

CALLORIA applies technical and organisational safeguards proportionate to the data and risks processed. The final notice should describe only controls that have been implemented and tested. Do not claim encryption at rest, independent penetration testing, ISO certification, SOC 2 attestation, a particular security standard, or tested disaster recovery unless supporting evidence is available.

The release owner must maintain access reviews, least-privilege roles, secret management, dependency and vulnerability monitoring, backup/restore evidence, incident handling and supplier oversight.

## 10. Your rights

Subject to the NDP Act and applicable exceptions, individuals may have rights to:

- be informed and obtain confirmation about processing;
- access and receive a copy of relevant personal data;
- request correction of inaccurate or incomplete information;
- request erasure or restriction where the law provides that right;
- object to processing in applicable circumstances, including direct marketing;
- request portability where the statutory conditions apply;
- withdraw consent where processing relies on consent, without affecting prior lawful processing;
- complain to the Nigeria Data Protection Commission (NDPC).

To exercise a right, contact the privacy contact shown above. We may request proportionate information to verify identity and protect other people's data. We will not require more identification than is reasonably needed. Requests will be handled without constraint or unreasonable delay, in accordance with applicable law.

## 11. Children and persons who may need additional protection

CONFIRM BEFORE PUBLICATION: decide the minimum age and audience for CALLORIA, assess whether the service is directed at children or may process children's personal data, implement age-appropriate notices and consent/guardian processes where required, and prevent children from being placed into staff/organisation workflows without appropriate safeguards. Do not invent an age threshold in marketing or policy copy before this decision is made.

## 12. Personal data breaches

CALLORIA will maintain a documented incident response process. Where a breach meets the statutory threshold, the controller must notify the NDPC within the period required by section 40(2) of the NDP Act (72 hours after becoming aware of a breach likely to result in a risk to individuals' rights and freedoms). Where the breach is likely to result in high risk to affected individuals, the controller must communicate with those individuals as required by section 40(3) and the GAID 2025. The process must identify the controller's response owner and escalation path; it must not rely on a promise that every security event is externally reportable.

## 13. Changes and contact

We will update this notice when our data practices, providers, legal obligations or service features materially change. The publication page should show an effective date and previous versions.

**Privacy contact:** CONFIRM BEFORE PUBLICATION.  
**Controller legal identity and address:** CONFIRM BEFORE PUBLICATION.

---

## Publication sign-off

This notice is not ready to publish until every item in `LEGAL-PUBLICATION-BLOCKERS.md` has an accountable owner and evidence. Legal counsel must approve the final wording.
