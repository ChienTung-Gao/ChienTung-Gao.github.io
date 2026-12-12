# Personal site

English academic site for Jiandong Gao, built with [Hugo Academic](https://github.com/HugoBlox/hugo-theme-academic-cv) (Hugo Blox).

## Edit

| What | File |
| --- | --- |
| Name, biography, email, education | `data/authors/me.yaml` |
| Homepage sections | `content/_index.md` |
| A project | `content/projects/<name>/index.md` |
| A paper | `content/publications/<name>/index.md` |

Project titles stay in Chinese. Paper titles stay in the language of the original publication.

## Preview

```sh
make serve
```

Then open http://localhost:1313/

## Publish on GitHub Pages

1. Create a repository named `<username>.github.io`.
2. Push this project to the `main` branch.
3. In the repository settings, set Pages → Source to **GitHub Actions**.
