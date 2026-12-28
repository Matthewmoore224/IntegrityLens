# IntegrityLens — Sample Data Integrity Audit

**Independent portfolio demonstration | Matthew Moore-Williams**  
**Data source:** Synthetic demonstration dataset (no real customer or league data)

## Executive summary

IntegrityLens is an explainable data integrity prototype developed with generative AI assistance. It combines robust statistical anomaly detection and configurable policy checks to prioritize changes for human review. This deterministic demonstration models approved historical changes and reviews potential exceptions.

| Audit indicator | Demonstration result |
|---|---:|
| Total records | 26 |
| Approved baseline records | 18 |
| Review records | 8 |
| Fitted numerical metric models | 2 |
| Flagged review records | 4 of 8 |
| High-priority records | 1 |

## Configuration and methodology

- Anomaly threshold: 3.5; high-priority statistical threshold: 7.0.
- Policy cutoff: December 13, 2026.
- Statistical baseline: median change and median absolute deviation (MAD) from at least five approved records per numerical metric.
- Policy checks flag changes with missing approval, explicitly unapproved changes, or dates after the cutoff.
- Categorical changes receive policy checks without a numerical anomaly score.

## Flagged findings

| Synthetic record | Change | Score | Priority | Reason |
|---|---|---:|---|---|
| Account E | 151 → 158 | 18.89 | High | Unapproved change; post-cutoff; statistical outlier |
| Account D | 165.45 → 166.95 | 4.05 | Review | Statistical outlier |
| Scoring configuration | 1 → 0 | 1.35 | Review | Unknown approval; post-cutoff |
| Rule configuration | Points scored → Head-to-head | N/A | Review | Unknown approval; post-cutoff |

## Recommended review process

1. Prioritize the high-risk record and inspect its source change log and authorization.
2. Confirm whether post-cutoff changes were allowed under the applicable policy.
3. Review the approved statistical outlier for a legitimate business explanation.
4. Record evidence, reviewer decisions, and remediation where appropriate before communicating conclusions.

## Customer success and compliance relevance

This workflow demonstrates how structured data, explainable findings, risk triage, and transparent communication can support customer onboarding, escalation resolution, compliance reviews, and stakeholder trust. The prototype processes imported data in the browser and does not persist it.

## Limitations

The data and entities in this report are entirely synthetic. Flags are review signals, not proof of wrongdoing; unflagged records do not establish compliance. The demonstration is not a production accuracy benchmark, legal opinion, or automated compliance decision system. The baseline requires independent validation and representative observations. Automated deterministic engine tests passed against the included demonstration dataset.

See `README.md` for the implementation, methodology, configuration, and test instructions.
