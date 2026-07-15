# Security Policy

## Supported versions

Only the most recent release of PrintReady AI receives security updates.

| Version | Supported |
|---|---|
| 1.0.x (latest) | ✅ |
| < 1.0 | ❌ |

---

## Reporting a vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

If you discover a vulnerability in PrintReady AI, please report it responsibly by emailing:

**[mkdharshini11@gmail.com]**

Include as much of the following as possible so the issue can be reproduced and addressed quickly:

- Type of vulnerability (e.g. authentication bypass, injection, insecure file handling, exposed credentials)
- Full path of the affected file(s) in the repository
- Any special configuration required to reproduce the issue
- Step-by-step instructions to reproduce
- Proof-of-concept or exploit code (if available)
- Potential impact — what an attacker could achieve by exploiting it

---

## What to expect

- **Acknowledgement** within 48 hours of your report
- **Initial assessment** (whether it's accepted or declined, with reasoning) within 5 business days
- **Fix timeline** communicated once the issue is confirmed
- **Credit** in the release notes for the fix, if you'd like it

If you don't hear back within 48 hours, please follow up — emails can get lost.

---

## Scope

The following are **in scope** for security reports:

- Authentication and authorisation bypass
- JWT handling issues (e.g. weak signing, missing expiry enforcement)
- SQL injection or database access issues
- Insecure file upload handling (malicious file types, path traversal)
- Azure Blob Storage misconfigurations (public access where private is expected)
- Rate limiting bypasses that could enable abuse
- Exposed secrets or credentials in code or git history
- CORS misconfiguration allowing unauthorised cross-origin access
- Privilege escalation between customer and printer roles

The following are **out of scope**:

- Vulnerabilities in third-party services (Azure, Neon, Render, Vercel) — report these to the respective vendor
- Issues requiring physical access to the server or device
- Social engineering attacks
- Low-severity findings that have no realistic attack path (e.g. the known low-severity dev-server-only esbuild issue documented in README.md)
- Denial of service attacks beyond rate-limit bypass

---

## Security measures in this codebase

For context when evaluating potential issues:

- Passwords hashed with bcrypt (cost factor 12) — plain text passwords are never stored or logged
- JWT tokens expire after 7 days and are signed with a 64-character random secret
- All Azure files are stored privately and served only via time-limited SAS URLs (60-minute expiry)
- Files are automatically deleted after 7 days via Azure Lifecycle Management
- Input validation and sanitisation on all auth endpoints via `express-validator`
- Rate limiting on every route group (auth: 5/15min, uploads: 20/15min, general: 100/15min)
- Printer accounts are scoped to a shop and can only access jobs within their own shop
- CORS restricted to the configured frontend URL only

---

## Preferred language

English.
