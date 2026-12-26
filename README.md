# UD Explorer

Browser viewer and pattern workbench for Universal Dependencies CoNLL-U trees.
The bundled corpus is UD English-EWT. The UI is in Russian; i18n is not in this release.

[Русская инструкция](README_ru.md) · [Design notes and measured counts (Russian)](docs/research_ru.md)

**LIVE:** [https://den1s0v.github.io/explore-ud/](https://den1s0v.github.io/explore-ud/)

## What it does

- Browse sentences, filter by substring, `/regex/`, or sentence id, and switch train/dev/test or the “simple affirmative” (stage 1) subset.
- Show a dependency tree as SVG arcs or an outline, with tooltips for UPOS, deprel, and features, phrase collapsing, and the CoNLL-U table.
- Run Grew-like patterns (`pattern` / `without` / `hypothesis`) and inspect match counts, word order, node completions, linear frames, and hypothesis hits vs. counterexamples.
- Tabulate dependent position relative to the head for each deprel.
- Open your own `.conllu` file from the header (for example CoreNLP output).
- Open a sentence in a new browser tab with Ctrl+click or middle-click on a list row or a query example. The address uses `#sent=<sent_id>`. Duplicating the current tab keeps that sentence.

## Screenshots

Files in the repository: [`ud-explorer/docs/screenshot_tree.png`](ud-explorer/docs/screenshot_tree.png), [`ud-explorer/docs/screenshot_query.png`](ud-explorer/docs/screenshot_query.png).

![Sentence tab with a dependency tree and the CoNLL-U table](ud-explorer/docs/screenshot_tree.png)

![Query tab with a pattern and highlighted matches](ud-explorer/docs/screenshot_query.png)

## Quick start

The app loads `data/en_ewt-ud-{train,dev,test}.conllu` with `fetch`, so it needs a static HTTP server. Opening `index.html` via `file://` will not work. Treebank files are **not** stored in this repository.

### Data

From the repo root:

```bash
cd ud-explorer
./get_data.sh
```

On Windows (Git Bash, or any environment with `curl`):

```bat
cd ud-explorer
mkdir data
curl -L -o data\en_ewt-ud-train.conllu https://raw.githubusercontent.com/UniversalDependencies/UD_English-EWT/master/en_ewt-ud-train.conllu
curl -L -o data\en_ewt-ud-dev.conllu https://raw.githubusercontent.com/UniversalDependencies/UD_English-EWT/master/en_ewt-ud-dev.conllu
curl -L -o data\en_ewt-ud-test.conllu https://raw.githubusercontent.com/UniversalDependencies/UD_English-EWT/master/en_ewt-ud-test.conllu
```

### Serve

Unix:

```bash
cd ud-explorer
./serve.sh
```

Windows:

```bat
cd ud-explorer
python -m http.server 8765 --bind 127.0.0.1
```

Open http://127.0.0.1:8765/

## Tests

Corpus checks and the example script need the downloaded `.conllu` files. Unit tests on the built-in fixture run without them.

```bash
cd ud-explorer/test
npm i
npm test
node examples.js
```

`node ui.js` is a Chrome UI smoke test (needs `puppeteer-core`, a running server on port 8765, and Chrome; the script currently looks for `/usr/bin/google-chrome`).

## GitHub Pages

The live app is [https://den1s0v.github.io/explore-ud/](https://den1s0v.github.io/explore-ud/).

The workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) downloads UD English-EWT at deploy time and publishes `ud-explorer/` as the site root. Treebank files are not in git, so a branch deploy of the repository cannot serve `data/*.conllu`.

1. Push this repository to GitHub.
2. **Settings → Pages → Build and deployment → Source: GitHub Actions**. Do not use “Deploy from a branch”.
3. After **Deploy GitHub Pages** succeeds, open [https://den1s0v.github.io/explore-ud/](https://den1s0v.github.io/explore-ud/).

The published site redistributes the treebank under its original license. Keep the attribution below.

## Layout

| Path | Role |
|---|---|
| `ud-explorer/` | Static app (`index.html`, `js/`), download/serve scripts, tests, screenshots |
| `docs/research_ru.md` | Design critique, query language, and corpus counts |
| `deprels_en_ru.md` | EWT deprel notes (Russian) |
| `feasibility_ru.md` | UD vs. textbook terminology (Russian) |
| `resources_map.md` | Links on UD, Grew, SUD (Russian) |

## License

Application code: free to use (see `ud-explorer/DATA_LICENSE.txt`). No SPDX license file is included yet.

Data: Universal Dependencies English Web Treebank (UD_English-EWT), annotations CC BY-SA 4.0, with additional terms for the source texts (LDC2012T13). See the [treebank repository](https://github.com/UniversalDependencies/UD_English-EWT).
