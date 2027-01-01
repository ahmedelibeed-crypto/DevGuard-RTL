# Security

DevGuard scans text and syntax trees, never evaluates pasted/project JavaScript, follows symlinks, or fetches imported URLs. Live Scan retains text only in the page's memory; explicit report download or dashboard import is user-controlled. Existing review reports persist in local storage. Limit source input to 100,000 characters in the browser and 2 MB per CLI file. Do not scan untrusted HTML with the optional mobile tool: it renders trusted local HTML with scripts and network disabled, but local file references may still be read.

Report a vulnerability privately using GitHub's **Security → Report a vulnerability** when available. If unavailable, open a minimal issue asking for a private disclosure channel; do not post exploit details or secrets. Include affected version, minimal sanitized reproduction, and impact. No security audit or guaranteed response SLA is claimed.

Version 0.4.0 is the existing release; 0.5.0 is a development preview, not a published release.
