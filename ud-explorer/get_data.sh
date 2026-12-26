#!/bin/sh
# Скачивает UD English EWT (CC BY-SA 4.0) с GitHub в ./data
cd "$(dirname "$0")" && mkdir -p data
for s in train dev test; do
  curl -L -o data/en_ewt-ud-$s.conllu https://raw.githubusercontent.com/UniversalDependencies/UD_English-EWT/master/en_ewt-ud-$s.conllu
done
