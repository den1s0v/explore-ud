#!/bin/sh
# Запуск статического сервера: http://127.0.0.1:8765/
cd "$(dirname "$0")" && exec python -m http.server 8765 --bind 127.0.0.1
