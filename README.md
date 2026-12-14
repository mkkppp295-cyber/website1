# Гармоника

[![Deploy static site](https://github.com/mkkppp295-cyber/website1/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/mkkppp295-cyber/website1/actions/workflows/deploy.yml)

Статический веб-проект для изучения музыкальной гармонии и создания аккордных последовательностей. Интерактивный конструктор работает в браузере без серверной части; звук не воспроизводится.

Файлы проекта: `index.html`, `style.css`, `script.js`, `images/`.

## CI/CD

При каждом push в main GitHub Actions проверяет структуру HTML, идентификаторы, ссылки и локальные ресурсы, затем синтаксис JavaScript. Если проверки успешны, собирается артефакт и сайт публикуется на GitHub Pages.
