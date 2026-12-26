# Карта ресурсов: UD и английский — для тренажёра порядка слов

Составлено 11.12.2026 (Европа/Волгоград, UTC+3). Файл — обычный Markdown для Markor, без HTML.

**Пометки.** ✔ — страницу/файл я открыл и прочитал этим проходом (HTTP 200 и текст получен). ◐ — открыл частично или только метаданные. ✖ — не открылось из моей среды (таймаут/404); тогда ссылка не проверена. «Моё мнение» — мои выводы, а не факт из источника.

**Важное про среду.** Компьютер пользователя сейчас офлайн, и мой браузинг шёл через мою собственную сеть, не через его компьютер. На результат это почти не влияет, кроме нескольких сервисов ÚFAL/LINDAT (PML-TQ, UDPipe REST, TEITOK) — они не ответили за 15 с из моей сети, так что их работу я не проверил (пометка ✖).

---

## 0. Если читать только десять ссылок

1. ✔ Гайдлайны UD, общий вход: https://universaldependencies.org/guidelines.html
2. ✔ Английская часть гайдлайнов (все английские связи): https://universaldependencies.org/en/index.html
3. ✔ Каждая связь отдельно — шаблон `https://universaldependencies.org/en/dep/<связь>.html`, подтипы через дефис: `https://universaldependencies.org/en/dep/obl-agent.html`; `aux` — `.../en/dep/aux_.html`. Для всех 51 связи EWT страница `en/dep` существует (проверено скачиванием).
4. ✔ Статистика и примеры по EWT: https://universaldependencies.org/treebanks/en_ewt/index.html
5. ✔ Репозиторий данных: https://github.com/UniversalDependencies/UD_English-EWT
6. ✔ Место, где реально обсуждают гайдлайны: https://github.com/UniversalDependencies/docs/issues
7. ✔ Поиск по графам в браузере (в том числе английские SUD и UD): https://universal.grew.fr/
8. ✔ SUD (синтаксис «функциональные слова — вершины», ближе к школьной грамматике): https://surfacesyntacticud.org/ и гайдлайны https://docs.surfacesyntacticud.org/
9. ✔ Критика UD с точки зрения «традиционной» зависимостной грамматики: Osborne & Gerdes 2019, https://www.glossa-journal.org/article/10.5334/gjgl.537/
10. ✔ Единственная найденная мной работа, строящая обучающую «палитру» на зависимостной грамматике: Mozgovoy & Efimov 2013 (WordBricks), https://link.springer.com/article/10.1186/2192-1962-3-5

---

## 1. Портал UD

- ✔ Главная: https://universaldependencies.org/ — на ней (на момент проверки) релиз **2.19 от 15 ноября 2026**, ссылки на список релизов, список рассылки UD, **трекер гайдлайнов (Guidelines issue tracker)**, раздел «Tutorials and events», «Tools for working with UD» и «Projects related to UD» (SUD, Deep UD, Universal PropBank, CorefUD — на странице упомянуты; сами проекты я не открывал).
- ✔ Гайдлайны (оглавление): https://universaldependencies.org/guidelines.html — содержит разделы про токенизацию, POS, признаки, синтаксис, «Current guidelines (universal + language-specific)».
- ✔ Универсальный синтаксис — страницы-обзоры:
  - простой синтаксис: https://universaldependencies.org/u/overview/simple-syntax.html
  - специальные конструкции (копула, эллипсис, пассив и т. д.): https://universaldependencies.org/u/overview/specific-syntax.html
  - расширенные (enhanced) зависимости: https://universaldependencies.org/u/overview/enhanced-syntax.html
- ✔ Универсальные связи (список): https://universaldependencies.org/u/dep/index.html; все страницы: https://universaldependencies.org/u/dep/all.html. Зачем: определения «универсального» уровня. **Для тренажёра:** содержат оговорки, нужные для объяснений (например, на странице `advmod` прямо сказано, что UD не различает модификаторы сказуемого и модификаторы прилагательных; на `iobj` — предупреждение, что UD-«косвенное дополнение» ≠ традиционному).
- ✔ Английские связи (список): https://universaldependencies.org/en/dep/index.html. Зачем: единственное место, где описаны английские подтипы (`nmod:poss`, `obl:agent`, `acl:relcl`, `compound:prt`, `nsubj:outer`…). Именно эти страницы я использовал для `deprels_en_ru.md`.
- ✔ Английские части речи: https://universaldependencies.org/en/pos/index.html; признаки: https://universaldependencies.org/en/feat/index.html (например, залог — `Voice`: https://universaldependencies.org/en/feat/Voice.html). **Для тренажёра:** признаки (Tense, VerbForm, Voice, PronType, Polarity) нужны, чтобы расщепить «крупные» связи (`mark`, `xcomp`, `advmod`) по правилам из `feasibility_ru.md`.
- ✔ Статистика по английским корпусам: https://universaldependencies.org/treebanks/en-comparison.html и страницы конкретного корпуса, например https://universaldependencies.org/treebanks/en_ewt/index.html. На странице корпуса есть подстраницы статистики по связям/признакам (в сохранённом мной виде — в духе `en_ewt-feat-Voice`; открывал ссылку вида https://universaldependencies.org/treebanks/en_ewt/en_ewt-feat-Voice.html, она отвечает 200).
- ✔ Формат CoNLL-U: https://universaldependencies.org/format.html
- ✔ Инструменты (каталог): https://universaldependencies.org/tools.html
- ✔ Валидация: https://universaldependencies.org/contributing/validation.html — кратко: после каждого коммита автоматически проверяются документация и данные; не прошедшие проверку корпуса не выпускаются; есть онлайн-отчёт, список уровней, локальный запуск `validate.py` (репозиторий https://github.com/UniversalDependencies/tools ✔) и Udapi MarkBugs.
- ✔ Как вносить правки/участвовать: https://universaldependencies.org/contributing/index.html (старый адрес `contributing_data.html` — 404).
- ✔ События: https://universaldependencies.org/events.html (см. §5).
- ✔ История изменений гайдлайнов: https://universaldependencies.org/changes.html (в моём сохранённом `ud_changes.html`). **Зачем:** например, в 2.15 слиты `obl:tmod`/`obl:npmod` в `obl:unmarked` (это прямо сказано на странице `obl:unmarked`).

## 2. Данные: английские корпуса (GitHub-организация UD)

Организация: https://github.com/UniversalDependencies ✔. Английские репозитории (по GitHub API, актуально на 11.12.2026; предложения/токены — по странице сравнения https://universaldependencies.org/treebanks/en-comparison.html ✔; лицензия и жанр — по страницам корпусов).

- **UD_English-EWT** — https://github.com/UniversalDependencies/UD_English-EWT ✔. 16 622 предложения, 251 491 токен (254 820 синтаксических слов); блоги, группы новостей, e-mail, отзывы, Yahoo! Answers; лицензия CC BY-SA 4.0. Последний пуш в API: 24.11.2026. **Для тренажёра:** основной корпус (самая подробная английская разметка, вручную доведённая). Минус — «шумный» веб-текст (см. `list`, `goeswith`, `reparandum`).
- **UD_English-GUM** — https://github.com/UniversalDependencies/UD_English-GUM ✔. 14 353 пр., 252 284 ток.; много жанров (академический, новости, художественная, wiki, устная речь…); лицензия **CC BY-NC-SA 4.0 (некоммерческая)**. **Для тренажёра:** хороший второй источник для проверки «карты» на другом жанре; учесть NC.
- **UD_English-GUMReddit** — 895 пр., 15 958 ток.; блоги/соцсети; CC BY 4.0.
- **UD_English-LinES** — 5 696 пр., 105 137 ток.; художественная, нехудожественная, устная; **CC BY-NC-SA 4.0**. В моём SUD-сравнении LinES не участвовал; английское имя LinES намекает на параллельный англо-шведский корпус — это не проверял.
- **UD_English-ParTUT** — 2 090 пр., 49 033 ток.; право, новости, wiki; CC BY-NC-SA 4.0.
- **UD_English-PUD** — 1 000 пр., 21 051 ток.; новости, wiki; CC BY-SA 3.0. Параллельный набор (по описанию репозитория «Parallel Universal Dependencies»); как тест для парсера — моё мнение.
- **UD_English-Atis** — 5 432 пр., 61 473 ток.; устная; вопросы про авиарейсы; CC BY-SA 4.0. **Для тренажёра:** возможный источник для будущего этапа «вопросы» — моё мнение (ATIS известен как корпус запросов про авиарейсы; в UD-версии содержимое выборочно не проверял).
- **UD_English-CHILDES** — 48 183 пр., 289 817 ток.; устная детская речь, CC BY-SA 4.0. Короткие простые фразы — возможно полезно для самого простого уровня (моё мнение, не проверял).
- **UD_English-ESL** (корпус TLE) — 5 124 пр., 97 681 ток.; эссе изучающих английский (Cambridge FCE); CC BY-SA 4.0. **Ключевой для вашей задачи**, т. к. содержит ошибочные предложения и их исправленные версии (Berzak et al. 2016; §9). *Конфликт источников:* на `en/index` ESL помечен как снятый, а на главной UD и странице корпуса он указан в релизе 2.19 — я это не разрешил (см. §11).
- **UD_English-ESLSpok** — 2 320 пр., 21 312 ток.; устная речь изучающих; CC BY-SA 4.0.
- **UD_English-GENTLE** — 1 334 пр., 17 619 ток.; жанры включают `grammar-examples`, academic, legal, medical, poetry, social, spoken; CC BY-NC-SA 4.0. **Любопытно для вас:** отдельный жанр «примеры из грамматик» (по странице корпуса); как выглядит этот жанр, я не смотрел.
- **UD_English-CTeTex** — 276 пр., 9 273 ток.; нехудожественная; CC BY-SA 4.0. **UD_English-LittlePrince** — 500 пр., 6 852 ток.; художественная; CC BY-SA 4.0. **UD_English-Pronouns** — 285 пр., 1 640 ток. (специально про местоимения).
- **UD_English-PCEDT**, **UD_English-UniDive** — репозитории есть в организации (последний пуш 2021 и 2024 соответственно), в релизе 2.19 на странице сравнения не значатся; я их не открывал.

Организация также содержит:
- **docs** — https://github.com/UniversalDependencies/docs ✔ — исходники всего сайта-портала и **трекер обсуждений гайдлайнов** (см. §3). Последний пуш 10.12.2026.
- **tools** — https://github.com/UniversalDependencies/tools ✔ — `validate.py`, конвертеры и пр.

**Практическая рекомендация (моё мнение):** держать EWT как основной, GUM — как независимую проверку, ESL — как «проверку на ошибочных ответах». Для лицензии «в открытый тренажёр» — использовать только CC BY-SA/CC BY (EWT, GUMReddit, Atis, ESL…), а GUM/LinES/ParTUT/GENTLE (NC) — только для внутренних экспериментов; юридические детали не проверял.

## 3. Где обсуждаются гайдлайны (и «рабочие группы»)

- ✔ **Трекер docs** — https://github.com/UniversalDependencies/docs/issues. На странице «Contributing» сказано: «The issue tracker provides a forum for discussion of UD guidelines or treebanks. Any issues related to documentation and guidelines, even specific to one language, belong to the issue tracker of the docs repository». Трекеры отдельных корпусов — только для багов данных. По GitHub Search API на 11.12.2026: всего 1 084 issue (без PR), из них открытых 104.
  - Примеры содержательных английских обсуждений (названия и счётчики из API): #308 «Tough English sentence with “tough” adjective» (открыт, 71 комментарий); #717 «English PTB to UD 2.0» (открыт, 95 комм.); #1091 «“all too …” as a fixed or some other analysis?» (открыт, 35 комм.). Это не «рабочие группы», а эти ветки — реальное место, где решается, как размечать конкретные английские конструкции.
- ✔ **Почтовая рассылка UD** — https://lists.uu.se/sympa/info/lingfil-ud (страница отвечает; на портале сказано, что рассылка «primarily meant for announcements for data maintainers»).
- ✔ **Контакт по английским вопросам:** на страницах корпусов написано: «General annotation questions (either English-specific or cross-linguistic) can be raised in the main UD issue tracker» (так на странице EWT).
- **«Рабочих групп» как раздела портала UD я не нашёл.** Ближайшее, что существует, — проект **UniDive COST Action CA21167** (совместный проект UD и PARSEME; на странице `events` указан как «joint project of Universal Dependencies and PARSEME»): ✔ https://unidive.lisn.upsaclay.fr/ — у него **4 Working Groups**, срок действия 23.09.2022–22.09.2026, объявлен завершённым 23.09.2026 (по их новостям); рассылки остаются открытыми. Если вы имели в виду именно это — группы и их материалы нужно смотреть на их сайте; страницы групп я не открывал, **уточните у меня, что именно вы имели в виду**.
- ✔ **Дискуссии SUD** — https://github.com/surfacesyntacticud/docs/issues (страница отвечает 200). *Ранее (в черновых заметках) у SUD был замечен отдельный раздел Discussions; в этот раз его не открывал.*
- ✔ **Конкретная английская проблема «Enhanced English UD»:** статья Schuster & Manning (2016), см. §9.

## 4. Конференции, воркшопы, летние школы

По странице https://universaldependencies.org/events.html ✔:
- **UDW** (Workshop on Universal Dependencies): 2017 (NoDaLiDa), 2018, 2019, 2020, 2021 (пятый, проведён в марте 2022 из-за пандемии), 2023 (шестой), 2024 (седьмой, вместе с MWE и LREC-COLING), 2025 (восьмой, на SyntaxFest в Любляне); в списке на 2026 — 9-й UDW, на 2027 — 10-й UDW на SyntaxFest в Праге. Страница UDW 2025 — https://universaldependencies.org/udw25/ ✔ (от неё можно дойти до программ и сборников).
- Общие мероприятия: CoNLL 2017 и 2018 shared tasks (парсинг в UD), IWPT 2020 и 2021 (enhanced UD), туториал EACL 2017, тренинг-школа **UniDive UD/SUD/PARSEME** в Кишинёве (2024).
- **Зачем вам:** статьи UDW ищутся в ACL Anthology (https://aclanthology.org/); именно там появляются работы про английскую разметку, конверсию UD↔SUD и использование UD для обучения. Конкретные статьи из UDW я для вас в этом проходе не разбирал.

## 5. Поиск и визуализация по деревьям

- ✔ **Grew-match** — https://universal.grew.fr/ ; документация Grew — https://grew.fr/. Поиск по UD **и SUD** (корпуса `SUD_English-EWT@2.19` и т. п.), язык запросов с отрицательными условиями и порядком слов. Для вашей задачи — лучший способ быстро проверять гипотезы вручную; встроенный язык в моём прототипе — урезанный аналог.
- ✔ **Arborator** — https://arborator.grew.fr/ (страница отвечает) — онлайн-разметка и правка деревьев.
- ✔ **Udapi** — https://udapi.github.io/ (Python-фреймворк для работы с CoNLL-U; MarkBugs из Udapi упомянут на странице валидации UD).
- ✔ **Semgrex/Ssurgeon (Stanford)** — статья Bauer, Kiddon, Yeh и др. «Semgrex and Ssurgeon, Searching and Manipulating Dependency Graphs», arXiv:2404.16250, https://arxiv.org/abs/2404.16250 — я открыл PDF и проверил таблицу операторов: помимо `<`, `>`, `<<`, `>>` есть линейные `.`/`..` (непосредственно/где-то раньше), `$+`/`$++` (сестринские, слева-раньше), `>++`/`<++` и т. д. — т. е. **порядок слов в запросе** поддерживается. Документация: https://stanfordnlp.github.io/CoreNLP/tools_tregex.html ✔ и Stanza: https://stanfordnlp.github.io/stanza/client_regex.html ✔ (через клиент CoreNLP). Старый адрес `…/CoreNLP/semgrex.html` — 404.
- ✖ **PML-TQ** (ссылка «Search this treebank on-line: PML-TQ» есть на страницах корпусов) — https://lindat.mff.cuni.cz/services/pmltq/ : из моей сети таймаут, не проверено.
- ✖ **TEITOK (UD 2.19)** — сервис на lindat.mff.cuni.cz; таймаут, не проверено.
- ✔ Мой прототип: `ud-explorer/` — собственный язык запросов, в памяти, ничего не нужно разворачивать. О SETS, INESS, Odin и Annotatrix читайте раздел 2 «Обзор существующих инструментов» в `docs/research_ru.md`; в этом проходе я их заново не открывал.

## 6. SUD (Surface-Syntactic Universal Dependencies)

- ✔ Сайт: https://surfacesyntacticud.org/ ; гайдлайны: https://docs.surfacesyntacticud.org/ (раздел про универсальные связи — https://docs.surfacesyntacticud.org/guidelines/universal/ ✔); (`surfacesyntacticud.org/guidelines/` — 404, `surfacesyntacticud.github.io` перенаправляет).
- ✔ Статья: Gerdes, Guillaume, Kahane, Perrier (2018). *SUD or Surface-Syntactic Universal Dependencies: An annotation scheme near-isomorphic to UD.* UDW 2018, https://aclanthology.org/W18-6008/ ✔. (Другие SUD-публикации — на самом сайте SUD; ID статьи 2019 из ACL Anthology я не подтвердил, поэтому не цитирую.)
- ✔ Идея: функциональные слова (предлог, вспомогательный, связка, союз) — **вершины**; поэтому «сказуемое = связка/вспомогательный + именная часть/глагол» соответствует школьной схеме. Конвертация UD→SUD правилами на Grew двусторонняя, «почти изоморфная» (по названию статьи).
- ✔ Данные: для всех 14 английских корпусов есть `SUD_English-*@2.19` (видно по странице data на surfacesyntacticud.org). Скачивание — по шаблону `https://grew.fr/download/SUD_2.19/SUD_<язык>-<корпус>.tgz`; я скачал и использовал `SUD_English-EWT` (в его README: «automatically generated from UD_English-EWT … r2.19»).
- ✔ Конвертер/инструменты: https://github.com/surfacesyntacticud/tools ; страница конверсий: https://surfacesyntacticud.org/conversions/ (сохранённая мной копия `sudo_conversions_`).
- **Мои числа по сравнению UD и SUD на EWT** (корень на этапе 1, судьба `obl`, доля «вершина слева») — в `feasibility_ru.md`, раздел 3.
- ✔ Независимая критика: Osborne & Gerdes (2019), *The status of function words in dependency grammar: A critique of Universal Dependencies (UD)*, Glossa 4(1):17, https://doi.org/10.5334/gjgl.537 — утверждают, что подчинение служебных слов знаменательным лингвистически не обосновано, но UD-корпуса почти без потерь конвертируются в более «традиционную» разметку (из аннотации).

## 7. Парсеры английского — что выдают и в какой версии UD

Для вашей задачи важны **два вопроса**: (а) какую схему меток выдаёт парсер, (б) насколько стабильна эта схема между версиями.

- ✔ **Stanza** (Stanford NLP) — https://stanfordnlp.github.io/stanza/ ; по странице моделей — модели учатся на данных UD, в кэшированной документации указано «Universal Dependencies v2.12» (https://stanfordnlp.github.io/stanza/available_models.html). По странице «combined models» (https://stanfordnlp.github.io/stanza/combined_models.html ✔) модель английского по умолчанию — **комбинированная** на EWT + GUM + GUMReddit + PUD + Pronouns («when available, the combined models are the defaults»). Версия UD в самой свежей Stanza может быть новее, чем в кэшированной документации — **не проверено**. Метки — UD (basic).
- ✔ **UDPipe 2** — https://ufal.mff.cuni.cz/udpipe/2/models ; на странице моделей перечислены модели UD 2.17 (также 2.15, 2.12, 2.10). Для `english-ewt-ud-2.17-251125`: по таблице страницы UAS 91.59 / LAS **89.91** на «сыром» тексте и UAS 94.09 / LAS **92.36** при золотой токенизации. REST-сервис на lindat — ✖ (таймаут, не проверял).
- ✔ **Stanford CoreNLP** — https://stanfordnlp.github.io/CoreNLP/ ; на странице dependency-парсера (https://stanfordnlp.github.io/CoreNLP/depparse.html ✔) сказано, что парсер выдаёт три представления: basic, enhanced и **enhanced++** (`BasicDependenciesAnnotation`, `EnhancedDependenciesAnnotation`, `EnhancedPlusPlusDependenciesAnnotation`; «most users … will prefer enhanced++»), модель по умолчанию `edu/stanford/nlp/models/parser/nndep/english_UD.gz`, вывод в CoNLL-U — опция `-outputFormat conllu` (страница командной строки). **Версия UD на этих страницах не названа — не проверено**; в истории релизов (https://stanfordnlp.github.io/CoreNLP/history.html ✔) есть запись «3.5.2 2015-04-20: Switch to Universal Dependencies» и позднейшие «fix up some SD and UD conversion errors». Т. е. «enhanced++» — это Stanford-вариант enhanced-зависимостей (Schuster & Manning 2016, §9).
- ✔ **spaCy** — https://spacy.io/models/en ; метки зависимостей английских моделей — **не UD**, а схема ClearNLP (конвертация OntoNotes): в метаданных модели `en_core_web_sm-3.8.0` (https://github.com/explosion/spacy-models/blob/master/meta/en_core_web_sm-3.8.0.json) в источниках указаны OntoNotes 5 и «ClearNLP Constituent-to-Dependency Conversion», а набор меток парсера: `nsubj, nsubjpass, dobj, pobj, prep, attr, acomp, dative, agent, auxpass, relcl, npadvmod, oprd, prt…`. **Интересно для задачи:** эти метки по духу ближе к школьной грамматике (`dative`, `agent`, `acomp`/`attr` как предикативы, `pobj` — объект предлога), но они не стандартизированы, у них нет английских страниц-справочников уровня UD, и данные OntoNotes лицензируются отдельно («commercial (licensed by Explosion)» — из метаданных). Моё мнение: не базировать тренажёр на них.
- **Вывод по версиям (моё мнение):** UD-метки между версиями дрейфуют (пример, подтверждённый страницей UD: слияние `obl:tmod`/`obl:npmod` в `obl:unmarked` в релизе 2.15). Поэтому тренажёр нужно привязать к **явной версии** (`UD 2.19` + EWT 2.19 для данных) и держать «слой отображения» (см. `feasibility_ru.md`, §6) в конфигурационном файле, а не в коде.

## 8. Английские ресурсы по обучению (не UD, но нужны вам)

- ✔ **English Grammar Profile (EGP)** — O’Keeffe & Mark (2017), *The English Grammar Profile of learner competence: Methodology and key findings*, International Journal of Corpus Linguistics 22(4):457–489, https://doi.org/10.1075/ijcl.14086.oke ; описание проекта — https://www.cambridge.org/elt/blog/2015/11/11/introducing-english-grammar-profile-1-building-profile/ (оба адреса видны в поисковой выдаче, страницы целиком я не читал, ◐). Это инвентарь грамматических структур по уровням CEFR. **Зачем:** готовая «педагогическая» шкала для этапов тренажёра (что учить раньше). Онлайн-версия EGP: адрес, который я угадал (`englishprofile.org/english-grammar-profile/egp-online`), — 404; сайт https://www.englishprofile.org/ отвечает 200, но путь к таблице EGP не уточнён (◐).
- ✔ **POLKE** — Sagirov & Chen (2025, препринт OSF), *POLKE: A system for comprehensively annotating pedagogically-oriented grammatical structure use in language production*, https://sciety.org/articles/activity/10.31235/osf.io/zyxw3_v1 : система автоматически размечает использование грамматики по EGP; в аннотации — «satisfactory results» (цифр не привожу — полный текст не читал, ◐).

## 9. Ключевые статьи

- ✔ de Marneffe, Manning, Nivre, Zeman (2021). *Universal Dependencies.* Computational Linguistics 47(2). https://aclanthology.org/2021.cl-2.11/ — основной обзор схемы (принципы, история).
- ✔ Nivre, de Marneffe, Ginter, Hajič, Manning, Pyysalo, Schuster, Tyers, Zeman (2020). *Universal Dependencies v2: An Evergrowing Multilingual Treebank Collection.* LREC 2020. https://aclanthology.org/2020.lrec-1.497/
- ✔ Schuster & Manning (2016). *Enhanced English Universal Dependencies: An Improved Representation for Natural Language Understanding Tasks.* LREC 2016. https://aclanthology.org/L16-1376/ — enhanced / enhanced++ для английского.
- ✔ Berzak, Kenney, Spadine, Wang, Lam, Mori, Garza, Katz (2016). *Universal Dependencies for Learner English.* ACL 2016. https://aclanthology.org/P16-1070/ (PDF открыл) — Treebank of Learner English: 5 124 предложения из FCE, ручная разметка POS и UD, и **по каждому предложению — оригинал и исправленная версия**. По тексту: ошибки в целом ухудшают разбор «негативно, хотя и ограниченно» (на их данных в среднем −1.9 UAS, −2.21 LAS; для токенов внутри ошибок хуже: −4.67 UAS, −7.39 LAS).
- ✔ Gerdes, Guillaume, Kahane, Perrier (2018). SUD — см. §6.
- ✔ Osborne & Gerdes (2019) — см. §6. В статье же есть сравнение доли «вершина слева» в UD и в «чисто синтаксической» разметке для английского: 29.5% (UD) против 59.3% (синтаксическая) — на другом наборе данных и по другому подсчёту, чем у меня. Мои числа на EWT (без пунктуации): UD — 34.4%, SUD — 57.5%; направление то же.
- ✔ Mozgovoy & Efimov (2013). *WordBricks: a virtual language lab inspired by Scratch environment and dependency grammars.* Human-centric Computing and Information Sciences 3:5. https://link.springer.com/article/10.1186/2192-1962-3-5 — ближайший по идее к вашей «палитре» проект: блоки-«пазлы» по зависимостной грамматике, явная проблема порядка слов (см. `feasibility_ru.md`).
- ✔ Zanetti, Volodina, Graën. *Automatic Generation of Exercises for Second Language Learning from Parallel Corpus Data.* International Journal of TESOL Studies 3(2), 55–70. https://www.tesolunion.org/archives-info/73 — упражнение на **восстановление порядка слов**; в тексте сказано, что очень мало автоматических подходов к грамматическим упражнениям с порядком слов, и что у переставленного предложения бывает несколько допустимых решений. (Год: на странице журнала — 2025-10-10; в Språkbanken-библиографии — 2021; **расхождение, не разрешил**.)

## 10. Исследования по CALL/ICALL (карта; разбор — в `feasibility_ru.md`)

Список работ, которые я открывал в Turn 1 и дополнил в этом проходе (подробные пометки «открыто/не открыто» — в `feasibility_ru.md`, §1): FLAIR (Meurers и соавт.), WERTi, AGReE, GrammarTagger, Grammify, WordBricks, POLKE, EGP, Zanetti и соавт.

## 11. Известные расхождения и ограничения

- **Версия EWT.** README корпуса в моей копии: «Universal Dependencies English Web Treebank v2.18 — 2026-05-15», при этом релиз UD на главной — 2.19 (15.11.2026), и SUD-версия README говорит «version 2.19, r2.19». ID и текст предложений в UD- и SUD-копиях у меня совпали 16 622 из 16 622. Формулирую осторожно: «корпус соответствует набору предложений релиза 2.19», **не** утверждаю, что аннотация идентична другим выпускам.
- **ESL.** Страница `en/index` считает ESL снятым; главная и страница корпуса — в релизе 2.19. Не разрешил.
- **«Рабочие группы».** см. §3.
- **Организация на GitHub.** Список репозиториев из API у меня содержит 400 записей (с постраничной выгрузкой); точное общее число репозиториев не утверждаю.
- **Сервисы lindat.mff.cuni.cz** (PML-TQ, TEITOK, UDPipe REST) — не открылись из моей сети (✖).
- Что я **не** проверял: работоспособность всех внешних инструментов в реальной работе; качество разметки в корпусах, кроме EWT; Deep UD, Universal PropBank, CorefUD, SETS, INESS, Odin, Annotatrix (в этом проходе).
