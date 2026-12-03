#!/usr/bin/env python3
"""Regenerate the script-src hash allowlist in _headers from every inline <script> in *.html.
Static Cloudflare Pages cannot issue per-request nonces, so hashes are the only way to drop
'unsafe-inline' from script-src. Run after editing any inline script: python3 tools/build_csp.py"""
import base64, glob, hashlib, re, sys

HEADERS = "_headers"
SCRIPT_RE = re.compile(r"<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>", re.S | re.I)

def hashes():
    out = set()
    for f in sorted(glob.glob("*.html")):
        html = open(f, encoding="utf-8").read()
        for body in SCRIPT_RE.findall(html):
            if body.strip():
                out.add("'sha256-" + base64.b64encode(hashlib.sha256(body.encode()).digest()).decode() + "'")
    return sorted(out)

def main():
    hs = hashes()
    text = open(HEADERS, encoding="utf-8").read()
    lines = text.split("\n")
    for i, line in enumerate(lines):
        if line.strip().startswith("Content-Security-Policy:"):
            prefix, csp = line.split("Content-Security-Policy:", 1)
            parts = [p.strip() for p in csp.split(";") if p.strip()]
            rebuilt = []
            for p in parts:
                if p.startswith("script-src ") or p == "script-src":
                    rebuilt.append("script-src 'self' " + " ".join(hs))
                else:
                    rebuilt.append(p)
            lines[i] = prefix + "Content-Security-Policy: " + "; ".join(rebuilt)
            break
    else:
        sys.exit("CSP line not found in _headers")
    open(HEADERS, "w", encoding="utf-8").write("\n".join(lines))
    print(f"{len(hs)} inline scripts hashed; script-src now hash-only")

if __name__ == "__main__":
    main()
