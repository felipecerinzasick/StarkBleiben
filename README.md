# StarkBleiben Dashboard

Static MVP dashboard for a German 60+ prevention platform. It includes:

- Health-path onboarding
- Certified-course progress
- Weekly action plan
- Ask Jan coach messages
- Certificate center with example downloads
- Progress and independence metrics
- Short-video library

## Local Preview

Open `index.html` directly in a browser, or serve the folder:

```sh
python3 -m http.server 4173
```

Then visit `http://localhost:4173`.

## Render Deployment

This repo is ready for Render as a Static Site.

1. Push this folder to a GitHub/GitLab repository.
2. Create a new Render Static Site from that repository.
3. Use `./` as the publish directory.
4. Use `true` as the build command, or leave it empty in the Render dashboard.

The included `render.yaml` can also be used as a blueprint.
