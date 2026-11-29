# infra/

Ops helpers for Perin Devi Natyalayam.

| Path | Purpose |
| --- | --- |
| `restore_backup.sh` | Restore a gzipped `pg_dump` (local file or `s3://`) into `TARGET_DATABASE_URL` |

Application Dockerfiles live under `backend/` and `frontend/`. See `docs/RUNBOOK.md` for backup/restore procedures.
