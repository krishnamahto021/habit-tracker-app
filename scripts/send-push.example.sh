#!/usr/bin/env sh
set -eu

TOKEN="${1:-}"
HABIT_ID="${2:-}"

if [ -z "$TOKEN" ] || [ -z "$HABIT_ID" ]; then
  echo "Usage: ./scripts/send-push.example.sh EXPO_PUSH_TOKEN HABIT_ID"
  exit 1
fi

curl -sS -H "Content-Type: application/json" \
  -X POST https://exp.host/--/api/v2/push/send \
  -d "{
    \"to\": \"$TOKEN\",
    \"title\": \"Streak nudge\",
    \"body\": \"Tap to log your habit.\",
    \"data\": {
      \"screen\": \"/habit\",
      \"habitId\": \"$HABIT_ID\"
    }
  }"

echo
