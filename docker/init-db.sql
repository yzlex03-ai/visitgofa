-- VisitGofa.com — PostgreSQL 16 + PostGIS + pg_trgm + pgvector Initialization Schema
-- Supports spatial destination/business queries, bilingual English/Amharic trigram search,
-- and grounded RAG vector similarity retrieval (Milestones 7, 8, 9 & 10).

-- 1. Enable PostGIS for geospatial queries (nearby attractions, directory businesses, Gofa trails)
CREATE EXTENSION IF NOT EXISTS postgis;

-- 2. Enable pg_trgm for fuzzy English & Amharic (Ge'ez) search matching
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- 3. Enable pgvector for grounded RAG embeddings (1536-dim vector cosine similarity)
CREATE EXTENSION IF NOT EXISTS vector;

-- 4. Grounded Bilingual RAG Knowledge Chunks Table (M7-A / M8-B / M10)
CREATE TABLE IF NOT EXISTS gofa_knowledge_chunks (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL CHECK (
    entity_type IN (
      'destination',
      'category',
      'itinerary',
      'business',
      'trail',
      'seasonal_guide',
      'gateway_corridor',
      'story',
      'event',
      'practical_guide'
    )
  ),
  slug TEXT NOT NULL,
  locale TEXT NOT NULL CHECK (locale IN ('en', 'am')),
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  content_text TEXT NOT NULL,
  canonical_path TEXT NOT NULL,
  record_type TEXT NOT NULL DEFAULT 'editorial_verified' CHECK (
    record_type IN ('editorial_verified', 'sample_test_record', 'planning_estimate')
  ),
  verification_status TEXT NOT NULL DEFAULT 'verified',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  embedding vector(1536),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_gofa_knowledge_chunks_slug_locale UNIQUE (slug, locale)
);

CREATE INDEX IF NOT EXISTS idx_gofa_knowledge_chunks_locale_type
  ON gofa_knowledge_chunks (locale, entity_type);

CREATE INDEX IF NOT EXISTS idx_gofa_knowledge_chunks_trgm
  ON gofa_knowledge_chunks
  USING GIN ((title || ' ' || summary || ' ' || content_text) gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_gofa_knowledge_chunks_embedding_hnsw
  ON gofa_knowledge_chunks
  USING hnsw (embedding vector_cosine_ops);

-- 5. PostGIS Spatial Point-of-Interest Cache Table & GiST Index (SRID 4326 WGS84)
CREATE TABLE IF NOT EXISTS gofa_spatial_poi_cache (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('destination', 'business', 'event', 'trailhead')),
  slug TEXT NOT NULL UNIQUE,
  woreda_en TEXT NOT NULL,
  woreda_am TEXT NOT NULL,
  elevation_meters INTEGER,
  record_type TEXT NOT NULL DEFAULT 'editorial_verified' CHECK (
    record_type IN ('editorial_verified', 'sample_test_record')
  ),
  geom GEOMETRY(Point, 4326) NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gofa_spatial_poi_cache_geom_gist
  ON gofa_spatial_poi_cache
  USING GIST (geom);
