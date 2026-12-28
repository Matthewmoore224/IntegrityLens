# IntegrityLens
## AI-assisted data integrity and compliance analytics

IntegrityLens is an independent portfolio prototype developed using generative AI assistance by Matthew Moore-Williams. An audit of fantasy sports scoring prompted a broader question: how can customer-facing teams identify unusual changes in data, understand why a change is flagged, and support a transparent review?

### What the prototype does

- Imports structured change records from CSV.
- Learns a numerical baseline from approved historical changes for each metric.
- Flags anomalies with a robust statistical score, plus configurable policy checks for missing or unapproved changes and post-cutoff changes.
- Explains each flag with supporting evidence and exports the audit results to CSV.
- Runs analysis locally in the browser without collecting or persisting imported records.

This is a general data integrity tool, not an ESPN integration, a production compliance system, or a trained generative AI model.

### Try it locally

Prerequisites: a modern web browser and Python 3. No packages or API credentials are required.

From this directory:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser. Start with the synthetic demo, or import `sample.csv`. Adjust the anomaly threshold and policy cutoff, run the audit, and select a finding for an explanation.

### Model methodology

For metric m, let d = current - previous. The model fits approved baseline changes, requiring at least five numerical observations per metric. It calculates the median change and median absolute deviation (MAD). The absolute robust anomaly score is:

```text
score = |d - median| / max(1.4826 * MAD, 0.1)
```

The default review threshold is 3.5. A score at least twice the threshold is high priority. A separate policy layer checks approval status and whether a change is after the configured cutoff. Categorical data uses only the policy checks.

### Demonstration test results

| Synthetic dataset measure | Result |
| --- | ---: |
| Approved baseline records | 18 |
| Review records | 8 |
| Fitted metric models | 2 |
| Flagged records, default settings | 4 |
| High-priority records | 1 |

Run the automated engine checks with Node.js 18+:

```sh
node test.mjs
```

Tests cover expected demonstration results, approval and cutoff rules, CSV validation and round-trip parsing, and model threshold changes. These are deterministic prototype checks, not a real-world precision or recall evaluation.

### Input format

`date,entity,metric,previous,current,approval,set`

- date: YYYY-MM-DD
- entity: descriptive record identifier
- metric: the measured or configured field
- previous/current: previous and current values
- approval: approved, unapproved, or unknown
- set: baseline or review

Mark independently validated, known-good numerical changes as the approved baseline; send other records to review.

### Limitations and responsible use

The baseline must represent normal activity, and the fixed scale floor should be adapted to the units and variability of the metric. Review flags are not proof of misconduct. False positives and false negatives are possible; a person must verify source records, approvals and applicable policy. This prototype is not suitable for automated compliance decisions or claims of production accuracy.

All included examples are synthetic. No league identifiers, customer data, original audit evidence, authentication information or private contact details are included. The original audit report and hosted demo remain private.

### Portfolio context

Matthew's customer success and compliance work informs the use case: data reconciliation, risk identification, case triage, transparent stakeholder communication, and actionable reporting. Generative AI was used to assist implementation; the runtime anomaly engine is statistical and deterministic.
