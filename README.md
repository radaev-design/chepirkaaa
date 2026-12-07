Чепыркократия — вики

Чистые HTML/CSS/JS, без сборки. Локально: python -m http.server в этой папке → http://localhost:8000 (через file:// JSON не загрузится). GitHub Pages: загрузите папку в репозиторий → Settings → Pages → ветка main, корень.

Добавление записей

Откройте нужный файл в data/ и добавьте объект в массив. Код менять не нужно.

json
{"id":"unique-id","name":"Название","icon":"🐸","short":"Кратко (для карточки)","desc":"Полное описание","facts":{"Ключ":"Значение"}}
data/memes.json — мемы, data/characters.json — персонажи, data/events.json — летопись.
data/countries.json — государства. Для метки на карте добавьте "pin":[x,y,радиус] (координаты на картинке 1280×853).
Пустые desc/facts скрываются; пустое описание показывается как «Сведения пока неизвестны».
Карта: public/images/world-map.jpg. Стрелки и вспышки — массивы ARR и FL в начале js/app.js.
Гражданство (Supabase)
supabase.com → New project (Free). 2. SQL Editor → вставьте supabase.sql → Run.
Authentication → Sign In / Providers → включите Allow anonymous sign-ins (для защиты от ботов — ещё Attack Protection → CAPTCHA).
Project Settings → API → скопируйте Project URL и anon public key в js/config.js. Ключ service_role не публиковать!
Закоммитьте на GitHub. Пока config.js пуст — работает демо-режим (население 0, ничего общего не сохраняется). Один участник = одна запись (анонимный id браузера); ник уникален; смена страны — раз в час. Новые государства в SQL: добавьте id в check (country in (...)).
