#!/bin/sh
set -e

npx prisma db push --config prisma7.config.ts

exec npx next start -p "${PORT:-8000}"
