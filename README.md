# Ahmed Elnour: electrical engineering portfolio

A separate portfolio for electrical, control and instrumentation jobs, planned for eee.ahmedelnour.com.
The main site (interactive and game development) is its own repository, in `../ahmedelnour123.github.io`.

Plain HTML, CSS and JS: no build step, no dependencies. Open `index.html` in a browser to preview it.

```
index.html          all the content
assets/eee.css      styles; the colors are in :root at the top
assets/panel.js     the "Lose a phase" panel: the math and the drawing
assets/fonts/       Barlow Semi Condensed (headings) and Atkinson Hyperlegible Next (text)
images/thesis/      figures from the graduation thesis
images/og-image.png link preview image (1200x630)
cv/                 the CV download
```

## Update the CV

The CV comes from the CV repo: `../CV/[Base] Ahmed Elnour - Electrical and Electronics Engineer`.
Copy its PDF to `cv/electrical-engineer.pdf`.

## Publish

Not published yet. GitHub Pages allows one custom domain per repository, so this site needs its own GitHub repository,
with Pages turned on for `master`, and a DNS record for `eee` on ahmedelnour.com. `CNAME` and the link preview tag in
`index.html` already use `eee.ahmedelnour.com`.

## Facts

What may and may not be claimed is in `EEE-Knowledge-Base.md` in the JobHunt folder. The numbers in the project
section come from the thesis, so change them there first.
