# Lokeshwaran V portfolio

Static site: `index.html`, the case study `ai-stp-sentinel.html`, `css/`, `js/` and `assets/`. No build step, no backend. Google Fonts and the Lenis scroll script load from a CDN.

- `js/peb.js`: the steel building in the hero
- `js/stp.js`: the treatment plant scene and the small project drawings
- `css/build.css`: styles for both, the section transition and the case study page

After changing a CSS or JS file, raise its `?v=` number in both HTML files.

## Run locally
```
cd F:\portfolio
python -m http.server 8080
```
Open http://127.0.0.1:8080

## Edit content
All content is plain HTML in `index.html`. Each section is marked with a comment (`01 ABOUT`, `03 PROJECTS` and so on).

To add a project, copy an existing `<article class="card">` block inside the right project group and edit the text.
Put screenshots in `assets/img/projects/` and reference them with a relative path, for example
`assets/img/projects/my-project.png`. Compact cards use `class="card card--sm"`.

## Publish on GitHub Pages
1. Create a repository and push this folder. `.gitignore` keeps `linkedin-export/`, `linkedin-exporter/`, the resume PDF and the original photo out of the repository.
2. In the repository: Settings, Pages, Source: Deploy from a branch, Branch: `main`, folder `/ (root)`.
3. The site appears at `https://<username>.github.io/<repository>/`. All paths are relative, so it works under that sub path.
