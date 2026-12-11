# Maintained PostgreSQL 16 on Debian 13; tested against a new volume only.
# Existing databases need a separate PostGIS/OS compatibility and restore plan.
FROM postgres:16.16-trixie@sha256:ce81150802644ddfac1db4da9e63be6f2a3818aa6ee98a7a28838aeea65dc37a

# The official image configures the signed PGDG Trixie repository. Install
# matching server extensions from that repository, not archived Debian packages.
RUN set -eux; \
    server_version="$(dpkg-query -W -f='${Version}' postgresql-16)"; \
    apt-get update; \
    apt-get install -y --no-install-recommends \
        "postgresql-16=$server_version" postgresql-16-postgis-3 postgresql-16-pgvector; \
    for extension in postgis pg_trgm vector; do \
        test -r "$(pg_config --sharedir)/extension/$extension.control"; \
    done; \
    dpkg-query -W postgresql-16 postgresql-16-postgis-3 postgresql-16-pgvector; \
    rm -rf /var/lib/apt/lists/*
