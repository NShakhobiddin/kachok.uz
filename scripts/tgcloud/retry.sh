#!/usr/bin/env bash
# Telegram vaqtincha javob bermasa («Bot API request failed», «Wall timer exceeded») — kutib, buyruqni qayta ishga tushiradi.
# Faqat takrorlasa bo'ladigan buyruqlar uchun (joylash, bot sozlamalari). Hammasi yiqilsa — buyruqning o'z xato kodi bilan tugaydi.
#   bash scripts/tgcloud/retry.sh npx tgcloud push --force
# RETRY_WAITS — urinishlar orasidagi kutish, soniya (standart: 10 20 40, ya'ni ko'pi bilan 4 urinish)
set -u
read -ra waits <<< "${RETRY_WAITS:-10 20 40}"
total=$((${#waits[@]} + 1))
for ((i = 1; i <= total; i++)); do
  "$@" && exit 0
  code=$?
  if ((i == total)); then
    echo "::error::$total urinishda ham bajarilmadi (kod $code)" >&2
    exit "$code"
  fi
  echo "::warning::$i-urinish yiqildi (kod $code), ${waits[i - 1]} soniyadan keyin qayta uriniladi" >&2
  sleep "${waits[i - 1]}"
done
