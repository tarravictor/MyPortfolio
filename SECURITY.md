# Security policy

This is a static portfolio site hosted on GitHub Pages. It has no server code, no database and no logins.

## Reporting a problem

If you find a security issue, please email **victordanielle.tarra@gmail.com** with the page, what you found and how to reproduce it. Please do not open a public issue for it. I'll reply as soon as I can.

## How the site is protected

- **Content Security Policy** on every page: scripts, styles and fonts load only from this site. Inline scripts are allowed only by exact hash. Plugins, workers, media and form posts are blocked, and the only outside services are the GitHub contribution chart image, the Jotform contact form and FormSubmit, which delivers CV requests by email.
- **Trusted Types** are required, so the browser blocks script-injection sinks such as `innerHTML`.
- **No third-party fonts or trackers.** Fonts are self-hosted, and there are no analytics or cookies.
- **HTTPS only.** GitHub Pages serves the site over HTTPS, and the policy upgrades any insecure request.
- **Clickjacking guard.** Pages refuse to run inside someone else's frame.
- **Safe outside links.** Every link that opens a new tab uses `rel="noopener noreferrer"`.
- **Referrer policy** `strict-origin-when-cross-origin`, so full page addresses aren't shared with other sites.
- **Certificates are view-only copies** with watermarks; no original files are published.

GitHub Pages can't send custom HTTP headers, so the policy is set with `<meta>` tags. A few protections that only work as headers (such as `frame-ancestors`) are covered by the frame guard script instead.
