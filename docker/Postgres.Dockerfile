# Keep the existing PostgreSQL major and PostGIS base; add a pinned pgvector build.
FROM postgis/postgis:16-3.4@sha256:44126d872ac91993766c341e369c539e8196614321765d36a6f1bab0419a5fa5 AS pgvector-build

# PGDG moved Bullseye to its signed archive; keep the image's existing trust key.
RUN grep -rl 'apt\.postgresql\.org/pub/repos/apt' /etc/apt/sources.list.d \
    | xargs -r sed -i -E 's@https?://apt\.postgresql\.org/pub/repos/apt@https://apt-archive.postgresql.org/pub/repos/apt@g' \
    && apt-get update \
    && apt-get install -y --no-install-recommends build-essential ca-certificates curl postgresql-server-dev-16 \
    && rm -rf /var/lib/apt/lists/*

# pgvector v0.8.7, pinned upstream commit and checked source archive.
RUN curl --fail --silent --show-error --location \
      https://codeload.github.com/pgvector/pgvector/tar.gz/f37c13f68b57d2c3472b2214fbcff699d6d34876 \
      --output /tmp/pgvector.tar.gz \
    && echo '83d673c3b287cddbf3879f86215f043f2c2b56c69d37b2a77504910db1ed6e56  /tmp/pgvector.tar.gz' | sha256sum -c - \
    && mkdir -p /tmp/pgvector \
    && tar -xzf /tmp/pgvector.tar.gz --strip-components=1 -C /tmp/pgvector \
    && make -C /tmp/pgvector OPTFLAGS="" \
    && make -C /tmp/pgvector DESTDIR=/pgvector-out install

FROM postgis/postgis:16-3.4@sha256:44126d872ac91993766c341e369c539e8196614321765d36a6f1bab0419a5fa5
COPY --from=pgvector-build /pgvector-out/ /
RUN test -r "$(pg_config --sharedir)/extension/vector.control" \
    && test -r "$(pg_config --pkglibdir)/vector.so"
