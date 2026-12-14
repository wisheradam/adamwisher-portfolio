#!/usr/bin/env bash
set -euo pipefail
umask 077

usage() {
  echo 'Usage: admin-recovery.sh backup SERVICE ARCHIVE AGE_RECIPIENT' >&2
  echo '       admin-recovery.sh restore SERVICE ARCHIVE IDENTITY_FILE SHA256' >&2
  exit 2
}

[[ $# -ge 4 ]] || usage
mode=$1 service=$2 archive=$3
[[ "$service" =~ ^[A-Za-z0-9_-]+$ ]] || usage
[[ -n "${PGSERVICEFILE:-}" && -f "$PGSERVICEFILE" ]] || {
  echo "Set PGSERVICEFILE to a privately managed libpq service file." >&2
  exit 2
}
# Ignore inherited libpq service/credential routing overrides. Named services
# must bind host, DB, user and transport explicitly in the service file.
unset PGHOST PGHOSTADDR PGPORT PGDATABASE PGUSER PGOPTIONS PGSSLMODE PGSERVICE
export PGCONNECT_TIMEOUT=10
db="service=$service"

case "$mode" in
  backup)
    [[ $# -eq 4 && ! -e "$archive" ]] || usage
    tmp=$(mktemp "$(dirname -- "$archive")/.admin-recovery.XXXXXX")
    trap 'rm -f -- "$tmp"' EXIT
    pg_dump --no-password --format=custom --no-owner --no-acl -d "$db" | age -r "$4" > "$tmp"
    ln -- "$tmp" "$archive" # No replacement, even if the destination appeared during the dump.
    shasum -a 256 -- "$archive"
    ;;
  restore)
    [[ $# -eq 5 && -f "$archive" && -f "$4" && "$5" =~ ^[a-f0-9]{64}$ ]] || usage
    actual=$(shasum -a 256 < "$archive")
    [[ "${actual%% *}" == "$5" ]] || { echo "Archive digest mismatch." >&2; exit 1; }
    age -d -i "$4" < "$archive" > /dev/null
    state=$(psql -X -w -qAt -v ON_ERROR_STOP=1 -d "$db" -c "
      SELECT CASE WHEN EXISTS (
        SELECT 1 FROM pg_namespace
        WHERE nspname NOT IN ('public','information_schema','pg_catalog','pg_toast')
          AND nspname NOT LIKE 'pg_temp_%' AND nspname NOT LIKE 'pg_toast_temp_%'
      ) OR EXISTS (
        SELECT 1 FROM pg_class WHERE relnamespace='public'::regnamespace
        UNION ALL SELECT 1 FROM pg_proc WHERE pronamespace='public'::regnamespace
        UNION ALL SELECT 1 FROM pg_type WHERE typnamespace='public'::regnamespace
        UNION ALL SELECT 1 FROM pg_largeobject_metadata
        UNION ALL SELECT 1 FROM pg_extension WHERE extname <> 'plpgsql'
      ) THEN 'occupied' ELSE 'empty' END")
    [[ "$state" == empty ]] || { echo "Restore requires an empty isolated destination." >&2; exit 1; }
    age -d -i "$4" < "$archive" | pg_restore --no-password --single-transaction --exit-on-error --no-owner --no-acl -d "$db"
    ;;
  *) usage ;;
esac
