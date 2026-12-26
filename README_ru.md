# UD Explorer

Просмотрщик и рабочий стол шаблонов для деревьев Universal Dependencies в формате CoNLL-U.
Корпус по умолчанию — UD English-EWT. Интерфейс на русском; интернационализации в этой версии нет.

[English README](README.md) · [Разбор, язык шаблонов и числа по корпусу](docs/research_ru.md)

**LIVE:** [https://den1s0v.github.io/explore-ud/](https://den1s0v.github.io/explore-ud/)

## Что умеет

- Список предложений, фильтр по подстроке, `/regex/` или id, выбор train/dev/test и галочка «простые утвердительные» (этап 1).
- Дерево дугами SVG или списком, подсказки по UPOS, deprel и признакам, сворачивание фраз, таблица CoNLL-U.
- Шаблоны в духе Grew (`pattern` / `without` / `hypothesis`): число вхождений, порядок слов, достраивание узлов, линейные рамки, гипотеза с примерами обеих сторон.
- Таблица «зависимое слева от головы» по каждому deprel.
- Свой `.conllu` из шапки (в том числе вывод CoreNLP).
- Предложение в новой вкладке браузера: Ctrl+клик или средняя кнопка по строке списка или по примеру запроса. В адресе будет `#sent=<sent_id>`. Дубль текущей вкладки сохраняет это предложение.

## Снимки экрана

Файлы в репозитории: [`ud-explorer/docs/screenshot_tree.png`](ud-explorer/docs/screenshot_tree.png), [`ud-explorer/docs/screenshot_query.png`](ud-explorer/docs/screenshot_query.png).

![Вкладка «Предложение»: дерево и таблица CoNLL-U](ud-explorer/docs/screenshot_tree.png)

![Вкладка «Запрос / гипотеза»: шаблон и примеры вхождений](ud-explorer/docs/screenshot_query.png)

## Быстрый старт

Страница читает `data/en_ewt-ud-{train,dev,test}.conllu` через `fetch`, поэтому нужен статический HTTP-сервер. С `file://` не заработает. Файлы корпуса **не входят** в этот репозиторий.

### Данные

Из корня репозитория:

```bash
cd ud-explorer
./get_data.sh
```

Windows (Git Bash или среда с `curl`):

```bat
cd ud-explorer
mkdir data
curl -L -o data\en_ewt-ud-train.conllu https://raw.githubusercontent.com/UniversalDependencies/UD_English-EWT/master/en_ewt-ud-train.conllu
curl -L -o data\en_ewt-ud-dev.conllu https://raw.githubusercontent.com/UniversalDependencies/UD_English-EWT/master/en_ewt-ud-dev.conllu
curl -L -o data\en_ewt-ud-test.conllu https://raw.githubusercontent.com/UniversalDependencies/UD_English-EWT/master/en_ewt-ud-test.conllu
```

### Сервер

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

Откройте http://127.0.0.1:8765/

## Тесты

Проверки на корпусе и скрипт примеров требуют скачанные `.conllu`. Юнит-тесты на встроенной фикстуре работают без них.

```bash
cd ud-explorer/test
npm i
npm test
node examples.js
```

`node ui.js` — прогон интерфейса в Chrome (нужны `puppeteer-core`, сервер на порту 8765 и Chrome; скрипт сейчас ищет `/usr/bin/google-chrome`).

## GitHub Pages

Живое приложение: [https://den1s0v.github.io/explore-ud/](https://den1s0v.github.io/explore-ud/).

Workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) при деплое скачивает UD English-EWT и публикует `ud-explorer/` как корень сайта. Файлов корпуса нет в git, поэтому публикация из ветки не отдаёт `data/*.conllu`.

1. Отправьте репозиторий на GitHub.
2. **Settings → Pages → Build and deployment → Source: GitHub Actions**. Не выбирайте публикацию из ветки.
3. После успешного **Deploy GitHub Pages** откройте [https://den1s0v.github.io/explore-ud/](https://den1s0v.github.io/explore-ud/).

На сайте корпус распространяется на условиях исходной лицензии. Атрибуция — ниже.

## Состав

| Путь | Назначение |
|---|---|
| `ud-explorer/` | Статическое приложение (`index.html`, `js/`), скрипты данных и сервера, тесты, снимки |
| `docs/research_ru.md` | Критика наброска, язык запросов, числа по корпусу |
| `deprels_en_ru.md` | Заметки по deprel EWT |
| `feasibility_ru.md` | UD и школьные термины |
| `resources_map.md` | Ссылки: UD, Grew, SUD |

## Лицензия

Код приложения: свободно использовать (см. `ud-explorer/DATA_LICENSE.txt`). Отдельного SPDX-файла пока нет.

Данные: Universal Dependencies English Web Treebank (UD_English-EWT), аннотации CC BY-SA 4.0, плюс условия на исходные тексты (LDC2012T13). См. [репозиторий корпуса](https://github.com/UniversalDependencies/UD_English-EWT).
