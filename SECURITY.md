# Security policy

## Reporting a vulnerability

Do not open a public issue with exploit details, credentials, personal data, or screenshots of private spreadsheets. Use GitHub's private vulnerability reporting feature for this repository. If that feature is unavailable, contact the repository owner privately through their GitHub profile.

Include the affected revision, reproduction steps, impact, and any suggested mitigation. Replace all real credentials and personal data with redacted examples.

## Secrets and browser configuration

This application runs its Google integration in the browser. Values prefixed with `NEXT_PUBLIC_` are public by design and must never contain secrets. Restrict browser API keys by API and HTTP referrer, restrict OAuth clients by authorized origin, and grant the backing spreadsheet only to intended Google accounts.

If a credential is committed, revoke or rotate it first, then purge it from every Git reference. History rewriting alone cannot make an already exposed credential trustworthy again.
