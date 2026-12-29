#!/usr/bin/env bash
# Run on the VPS host with a pre-initialized, encrypted offsite restic repository.
set -euo pipefail
umask 077
: "${RESTIC_REPOSITORY:?}" "${RESTIC_PASSWORD_FILE:?}" "${DB_CONTAINER:?}"
work=$(mktemp -d)
trap 'rm -f "$work/postgres.dump"; rmdir "$work"' EXIT
docker exec "$DB_CONTAINER" pg_dump -U supabase_admin -d postgres -Fc > "$work/postgres.dump"
docker exec -i "$DB_CONTAINER" pg_restore --list < "$work/postgres.dump" >/dev/null
restic backup --stdin --stdin-filename postgres.dump --tag eduwikan < "$work/postgres.dump"
