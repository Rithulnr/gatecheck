# Gatecheck

A small release-planning tool with a Docker smoke test and optional continuous delivery to GitHub Pages. The browser runs the entire calculation locally.

## Try it

Open `site/index.html` directly. Choose **Try a failure spike** and **Export decision**. For the default case, the calculation is `floor(250000 × 10 / 10000) − 92 − 48 = 110`. The target is stored in basis points. A negative balance displays a hold decision. A zero balance passes. The scenario holds total traffic fixed.

With Node.js 24 and Docker, run these commands from this folder.

```sh
node --test
docker build -t gatecheck:demo .
docker run --rm -p 127.0.0.1:8181:8080 gatecheck:demo
```

Open [localhost on port 8181](http://127.0.0.1:8181). Stop the container with Ctrl+C. The image serves the static files using unprivileged Nginx.

## Pipeline

```mermaid
flowchart TD
  P[Push or pull request] --> T[Node tests]
  T --> B[Docker build]
  B --> S[Temporary container]
  S --> C{Served files match?}
  C -->|No| F[Fail job]
  C -->|Yes| G{Main and publishing enabled?}
  G -->|Yes| R[Publish static site to Pages]
  G -->|No| D[Finish checks]
```

Use this folder as the repository root. The workflow runs on pull requests, main pushes and manual dispatch. It compares the served files byte-for-byte with the source and removes the test container on exit. The release artifact contains only `site/`. The Docker image is temporary.

To publish when ready, enable GitHub Pages with **GitHub Actions** as the source, then set the Actions repository variable `PUBLISH_PAGES` to `true`. Restrict the `github-pages` environment to main. Run the workflow on main and check its deployment URL. Only enable this if you intend to share the page. Repository settings and plan must support Pages.

## Failure drill

Change an expected value in a test on a temporary branch, open a pull request and watch verification fail. Restore the value and watch the check pass. To roll back a published change, revert the affected commit on main and run the workflow again. A forecast entered in the UI is a manual scenario, independent of the CI release gate.

See [GitHub's publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
