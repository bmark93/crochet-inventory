#!/bin/sh
set -e

# Railway supports 1 persistent volume per service.
# If a volume is mounted at /storage, symlink /data, /uploads, and /attachments into /storage.
if [ -d "/storage" ]; then
  mkdir -p /storage/data /storage/uploads /storage/attachments
  for dir in data uploads attachments; do
    if [ ! -L "/$dir" ]; then
      rm -rf "/$dir"
      ln -s "/storage/$dir" "/$dir"
    fi
  done
fi

npx prisma db push --config prisma7.config.ts

exec npx next start -p "${PORT:-8000}"
