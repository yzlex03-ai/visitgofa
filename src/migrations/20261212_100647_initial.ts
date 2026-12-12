import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."_locales" AS ENUM('en', 'am');
  CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'editor', 'business_owner');
  CREATE TYPE "public"."enum_categories_group" AS ENUM('attraction', 'business', 'story');
  CREATE TYPE "public"."enum_destinations_category" AS ENUM('nature', 'culture', 'history', 'adventure', 'experiences');
  CREATE TYPE "public"."enum_destinations_editorial_workflow_status" AS ENUM('draft_review', 'pending_approval', 'approved');
  CREATE TYPE "public"."enum_destinations_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__destinations_v_version_category" AS ENUM('nature', 'culture', 'history', 'adventure', 'experiences');
  CREATE TYPE "public"."enum__destinations_v_version_editorial_workflow_status" AS ENUM('draft_review', 'pending_approval', 'approved');
  CREATE TYPE "public"."enum__destinations_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__destinations_v_published_locale" AS ENUM('en', 'am');
  CREATE TYPE "public"."enum_stories_theme" AS ENUM('cultural_heritage', 'ecology', 'gastronomy', 'history');
  CREATE TYPE "public"."enum_stories_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__stories_v_version_theme" AS ENUM('cultural_heritage', 'ecology', 'gastronomy', 'history');
  CREATE TYPE "public"."enum__stories_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__stories_v_published_locale" AS ENUM('en', 'am');
  CREATE TYPE "public"."enum_events_event_type" AS ENUM('cultural_festival', 'weekly_market', 'harvest_event', 'tourism_expo');
  CREATE TYPE "public"."enum_events_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__events_v_version_event_type" AS ENUM('cultural_festival', 'weekly_market', 'harvest_event', 'tourism_expo');
  CREATE TYPE "public"."enum__events_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__events_v_published_locale" AS ENUM('en', 'am');
  CREATE TYPE "public"."enum_businesses_languages_spoken" AS ENUM('am', 'en', 'gof', 'om');
  CREATE TYPE "public"."enum_businesses_business_type" AS ENUM('hotel', 'guesthouse', 'restaurant', 'coffee_house', 'tour_operator', 'local_guide', 'transport_4x4', 'dunguze_shop');
  CREATE TYPE "public"."enum_businesses_price_band" AS ENUM('budget', 'midrange', 'premium', 'custom_quote');
  CREATE TYPE "public"."enum_businesses_record_type" AS ENUM('verified_partner', 'sample_test_record');
  CREATE TYPE "public"."enum_businesses_verification_status" AS ENUM('unverified', 'pending_review', 'bureau_verified', 'suspended');
  CREATE TYPE "public"."enum_businesses_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__businesses_v_version_languages_spoken" AS ENUM('am', 'en', 'gof', 'om');
  CREATE TYPE "public"."enum__businesses_v_version_business_type" AS ENUM('hotel', 'guesthouse', 'restaurant', 'coffee_house', 'tour_operator', 'local_guide', 'transport_4x4', 'dunguze_shop');
  CREATE TYPE "public"."enum__businesses_v_version_price_band" AS ENUM('budget', 'midrange', 'premium', 'custom_quote');
  CREATE TYPE "public"."enum__businesses_v_version_record_type" AS ENUM('verified_partner', 'sample_test_record');
  CREATE TYPE "public"."enum__businesses_v_version_verification_status" AS ENUM('unverified', 'pending_review', 'bureau_verified', 'suspended');
  CREATE TYPE "public"."enum__businesses_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__businesses_v_published_locale" AS ENUM('en', 'am');
  CREATE TYPE "public"."enum_business_inquiries_business_record_type" AS ENUM('verified_partner', 'sample_test_record');
  CREATE TYPE "public"."enum_business_inquiries_preferred_channel" AS ENUM('whatsapp', 'telegram', 'email', 'website', 'structured_form');
  CREATE TYPE "public"."enum_business_inquiries_preferred_locale" AS ENUM('en', 'am');
  CREATE TYPE "public"."enum_business_inquiries_status" AS ENUM('received', 'forwarded', 'responded', 'closed', 'spam_blocked');
  CREATE TYPE "public"."enum_itineraries_daily_stages_distance_provenance" AS ENUM('corridor_measured', 'planning_estimate');
  CREATE TYPE "public"."enum_itinerary_season" AS ENUM('dry_highland_peak', 'green_harvest_shoulder', 'heavy_rains_caution');
  CREATE TYPE "public"."enum_itineraries_duration_category" AS ENUM('two_day', 'four_day', 'seven_day', 'custom');
  CREATE TYPE "public"."enum_itineraries_travel_style" AS ENUM('cultural_heritage', 'highland_trekking', 'overland_4x4_wildlife', 'agro_culinary');
  CREATE TYPE "public"."enum_itineraries_primary_transport_mode" AS ENUM('mixed_4x4_and_trek', 'dedicated_4x4', 'regional_and_walk');
  CREATE TYPE "public"."enum_itineraries_editorial_workflow_status" AS ENUM('draft_review', 'pending_approval', 'approved');
  CREATE TYPE "public"."enum_itineraries_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__itineraries_v_version_daily_stages_distance_provenance" AS ENUM('corridor_measured', 'planning_estimate');
  CREATE TYPE "public"."enum_itinerary_season_v" AS ENUM('dry_highland_peak', 'green_harvest_shoulder', 'heavy_rains_caution');
  CREATE TYPE "public"."enum__itineraries_v_version_duration_category" AS ENUM('two_day', 'four_day', 'seven_day', 'custom');
  CREATE TYPE "public"."enum__itineraries_v_version_travel_style" AS ENUM('cultural_heritage', 'highland_trekking', 'overland_4x4_wildlife', 'agro_culinary');
  CREATE TYPE "public"."enum__itineraries_v_version_primary_transport_mode" AS ENUM('mixed_4x4_and_trek', 'dedicated_4x4', 'regional_and_walk');
  CREATE TYPE "public"."enum__itineraries_v_version_editorial_workflow_status" AS ENUM('draft_review', 'pending_approval', 'approved');
  CREATE TYPE "public"."enum__itineraries_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__itineraries_v_published_locale" AS ENUM('en', 'am');
  CREATE TYPE "public"."enum_practical_guides_topic" AS ENUM('transport_and_roads', 'altitude_and_health', 'cultural_etiquette', 'money_and_connectivity', 'packing_and_gear', 'bureau_and_safety');
  CREATE TYPE "public"."enum_practical_guides_editorial_workflow_status" AS ENUM('draft', 'in_review', 'approved');
  CREATE TYPE "public"."enum_practical_guides_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__practical_guides_v_version_topic" AS ENUM('transport_and_roads', 'altitude_and_health', 'cultural_etiquette', 'money_and_connectivity', 'packing_and_gear', 'bureau_and_safety');
  CREATE TYPE "public"."enum__practical_guides_v_version_editorial_workflow_status" AS ENUM('draft', 'in_review', 'approved');
  CREATE TYPE "public"."enum__practical_guides_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__practical_guides_v_published_locale" AS ENUM('en', 'am');
  CREATE TYPE "public"."enum_guide_booking_requests_requested_languages" AS ENUM('gofatho', 'oyda', 'amharic', 'english');
  CREATE TYPE "public"."enum_guide_booking_requests_service_type" AS ENUM('highland_heritage_guide', 'maze_wildlife_scout', '4x4_overland_driver_guide', 'dunguze_artisan_interpreter');
  CREATE TYPE "public"."enum_guide_booking_requests_preferred_locale" AS ENUM('en', 'am');
  CREATE TYPE "public"."enum_guide_booking_requests_booking_status" AS ENUM('unconfirmed_request', 'bureau_reviewing', 'guide_matched', 'archived', 'spam_blocked');
  CREATE TYPE "public"."enum_audit_logs_action_type" AS ENUM('create', 'update', 'status_transition', 'verification_review', 'seed_sync');
  CREATE TYPE "public"."enum_audit_logs_target_collection" AS ENUM('destinations', 'businesses', 'business-inquiries', 'guide-booking-requests', 'itineraries', 'stories', 'events', 'practical-guides', 'categories');
  CREATE TYPE "public"."enum_audit_logs_actor_role" AS ENUM('admin', 'editor', 'business_owner', 'system_seed');
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'schedulePublish');
  CREATE TYPE "public"."enum_payload_jobs_log_state" AS ENUM('failed', 'succeeded');
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'schedulePublish');
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"role" "enum_users_role" DEFAULT 'editor' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"photographer_credit" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_hero_url" varchar,
  	"sizes_hero_width" numeric,
  	"sizes_hero_height" numeric,
  	"sizes_hero_mime_type" varchar,
  	"sizes_hero_filesize" numeric,
  	"sizes_hero_filename" varchar
  );
  
  CREATE TABLE "media_locales" (
  	"alt" varchar NOT NULL,
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar NOT NULL,
  	"group" "enum_categories_group" DEFAULT 'attraction' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "categories_locales" (
  	"title" varchar NOT NULL,
  	"description" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "destinations_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "destinations_gallery_locales" (
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "destinations_highlights" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "destinations_highlights_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "destinations_activities" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "destinations_activities_locales" (
  	"name" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "destinations_practical_tips" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "destinations_practical_tips_locales" (
  	"tip" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "destinations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"category" "enum_destinations_category" DEFAULT 'nature',
  	"featured" boolean DEFAULT false,
  	"hero_media_id" integer,
  	"elevation_meters" numeric,
  	"distance_from_sawla_km" numeric,
  	"latitude" numeric,
  	"longitude" numeric,
  	"editorial_workflow_status" "enum_destinations_editorial_workflow_status" DEFAULT 'approved',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_destinations_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "destinations_locales" (
  	"title" varchar,
  	"woreda" varchar,
  	"tagline" varchar,
  	"summary" varchar,
  	"story" jsonb,
  	"best_season" varchar,
  	"travel_time" varchar,
  	"difficulty" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_destinations_v_version_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"media_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_destinations_v_version_gallery_locales" (
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_destinations_v_version_highlights" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_destinations_v_version_highlights_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_destinations_v_version_activities" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_destinations_v_version_activities_locales" (
  	"name" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_destinations_v_version_practical_tips" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_destinations_v_version_practical_tips_locales" (
  	"tip" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_destinations_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_category" "enum__destinations_v_version_category" DEFAULT 'nature',
  	"version_featured" boolean DEFAULT false,
  	"version_hero_media_id" integer,
  	"version_elevation_meters" numeric,
  	"version_distance_from_sawla_km" numeric,
  	"version_latitude" numeric,
  	"version_longitude" numeric,
  	"version_editorial_workflow_status" "enum__destinations_v_version_editorial_workflow_status" DEFAULT 'approved',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__destinations_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__destinations_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_destinations_v_locales" (
  	"version_title" varchar,
  	"version_woreda" varchar,
  	"version_tagline" varchar,
  	"version_summary" varchar,
  	"version_story" jsonb,
  	"version_best_season" varchar,
  	"version_travel_time" varchar,
  	"version_difficulty" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "stories_body_paragraphs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "stories_body_paragraphs_locales" (
  	"paragraph" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "stories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"theme" "enum_stories_theme" DEFAULT 'cultural_heritage',
  	"reading_time_minutes" numeric DEFAULT 5,
  	"published_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_stories_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "stories_locales" (
  	"title" varchar,
  	"author_name" varchar,
  	"author_role" varchar,
  	"excerpt" varchar,
  	"pull_quote" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "stories_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"destinations_id" integer
  );
  
  CREATE TABLE "_stories_v_version_body_paragraphs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_stories_v_version_body_paragraphs_locales" (
  	"paragraph" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_stories_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_theme" "enum__stories_v_version_theme" DEFAULT 'cultural_heritage',
  	"version_reading_time_minutes" numeric DEFAULT 5,
  	"version_published_at" timestamp(3) with time zone,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__stories_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__stories_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_stories_v_locales" (
  	"version_title" varchar,
  	"version_author_name" varchar,
  	"version_author_role" varchar,
  	"version_excerpt" varchar,
  	"version_pull_quote" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_stories_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"destinations_id" integer
  );
  
  CREATE TABLE "events" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"event_type" "enum_events_event_type" DEFAULT 'cultural_festival',
  	"start_date" varchar,
  	"end_date" varchar,
  	"latitude" numeric,
  	"longitude" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_events_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "events_locales" (
  	"title" varchar,
  	"woreda" varchar,
  	"season_window" varchar,
  	"venue_name" varchar,
  	"summary" varchar,
  	"visitor_guidance" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_events_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_event_type" "enum__events_v_version_event_type" DEFAULT 'cultural_festival',
  	"version_start_date" varchar,
  	"version_end_date" varchar,
  	"version_latitude" numeric,
  	"version_longitude" numeric,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__events_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__events_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_events_v_locales" (
  	"version_title" varchar,
  	"version_woreda" varchar,
  	"version_season_window" varchar,
  	"version_venue_name" varchar,
  	"version_summary" varchar,
  	"version_visitor_guidance" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "businesses_languages_spoken" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_businesses_languages_spoken",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "businesses_services_offered" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "businesses_services_offered_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "businesses_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "businesses_gallery_locales" (
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "businesses" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"business_type" "enum_businesses_business_type" DEFAULT 'hotel',
  	"price_band" "enum_businesses_price_band" DEFAULT 'midrange',
  	"location_location_point" geometry(Point),
  	"location_latitude" numeric,
  	"location_longitude" numeric,
  	"contact_whatsapp_number" varchar,
  	"contact_telegram_handle" varchar,
  	"contact_email" varchar,
  	"contact_phone" varchar,
  	"contact_website" varchar,
  	"contact_inquiry_enabled" boolean DEFAULT true,
  	"hero_media_id" integer,
  	"owner_id" integer,
  	"record_type" "enum_businesses_record_type" DEFAULT 'sample_test_record',
  	"verification_status" "enum_businesses_verification_status" DEFAULT 'pending_review',
  	"verified_at" timestamp(3) with time zone,
  	"featured" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_businesses_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "businesses_locales" (
  	"name" varchar,
  	"woreda" varchar,
  	"town" varchar,
  	"tagline" varchar,
  	"description" varchar,
  	"location_address_label" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "businesses_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"destinations_id" integer
  );
  
  CREATE TABLE "_businesses_v_version_languages_spoken" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__businesses_v_version_languages_spoken",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_businesses_v_version_services_offered" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_services_offered_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_businesses_v_version_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"media_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_businesses_v_version_gallery_locales" (
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_businesses_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_business_type" "enum__businesses_v_version_business_type" DEFAULT 'hotel',
  	"version_price_band" "enum__businesses_v_version_price_band" DEFAULT 'midrange',
  	"version_location_location_point" geometry(Point),
  	"version_location_latitude" numeric,
  	"version_location_longitude" numeric,
  	"version_contact_whatsapp_number" varchar,
  	"version_contact_telegram_handle" varchar,
  	"version_contact_email" varchar,
  	"version_contact_phone" varchar,
  	"version_contact_website" varchar,
  	"version_contact_inquiry_enabled" boolean DEFAULT true,
  	"version_hero_media_id" integer,
  	"version_owner_id" integer,
  	"version_record_type" "enum__businesses_v_version_record_type" DEFAULT 'sample_test_record',
  	"version_verification_status" "enum__businesses_v_version_verification_status" DEFAULT 'pending_review',
  	"version_verified_at" timestamp(3) with time zone,
  	"version_featured" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__businesses_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__businesses_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_businesses_v_locales" (
  	"version_name" varchar,
  	"version_woreda" varchar,
  	"version_town" varchar,
  	"version_tagline" varchar,
  	"version_description" varchar,
  	"version_location_address_label" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_businesses_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"destinations_id" integer
  );
  
  CREATE TABLE "business_inquiries" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"reference_code" varchar NOT NULL,
  	"business_id" integer,
  	"business_slug" varchar NOT NULL,
  	"business_record_type" "enum_business_inquiries_business_record_type" DEFAULT 'sample_test_record' NOT NULL,
  	"business_owner_id" integer,
  	"visitor_name" varchar NOT NULL,
  	"visitor_email" varchar NOT NULL,
  	"visitor_phone" varchar,
  	"preferred_channel" "enum_business_inquiries_preferred_channel" DEFAULT 'structured_form' NOT NULL,
  	"preferred_locale" "enum_business_inquiries_preferred_locale" DEFAULT 'en' NOT NULL,
  	"travel_date_window" varchar NOT NULL,
  	"party_size" numeric DEFAULT 2 NOT NULL,
  	"message" varchar NOT NULL,
  	"status" "enum_business_inquiries_status" DEFAULT 'received' NOT NULL,
  	"security_meta_client_ip_hash" varchar,
  	"security_meta_channel_verified_at_submission" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "itinerary_trail_corridors" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"corridor_slug" varchar
  );
  
  CREATE TABLE "itineraries_daily_stages_activities" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "itineraries_daily_stages_activities_locales" (
  	"activity" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "itineraries_daily_stages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"day_number" numeric,
  	"stage_distance_km" numeric,
  	"distance_provenance" "enum_itineraries_daily_stages_distance_provenance" DEFAULT 'corridor_measured',
  	"target_elevation_meters" numeric
  );
  
  CREATE TABLE "itineraries_daily_stages_locales" (
  	"stage_title" varchar,
  	"overnight_base" varchar,
  	"estimated_travel_duration" varchar,
  	"transport_notes" varchar,
  	"road_and_trail_condition_note" varchar,
  	"accommodation_recommendation" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "itinerary_seasons" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_itinerary_season",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "itineraries" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"duration_category" "enum_itineraries_duration_category" DEFAULT 'two_day',
  	"duration_days" numeric DEFAULT 2,
  	"travel_style" "enum_itineraries_travel_style" DEFAULT 'cultural_heritage',
  	"primary_transport_mode" "enum_itineraries_primary_transport_mode" DEFAULT 'mixed_4x4_and_trek',
  	"total_estimated_distance_km" numeric,
  	"route_geometry_geo_json_line_string" jsonb,
  	"budget_estimate_estimated_per_person_etb" numeric,
  	"budget_estimate_estimated_per_person_usd" numeric,
  	"budget_estimate_illustrative_exchange_rate_etb_per_usd" numeric DEFAULT 125,
  	"budget_estimate_exchange_rate_config_date" varchar DEFAULT '2026-11-26',
  	"featured" boolean DEFAULT true,
  	"editorial_workflow_status" "enum_itineraries_editorial_workflow_status" DEFAULT 'approved',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_itineraries_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "itineraries_locales" (
  	"title" varchar,
  	"tagline" varchar,
  	"summary" varchar,
  	"start_hub" varchar,
  	"end_hub" varchar,
  	"elevation_range_label" varchar,
  	"seasonal_guidance_best_season_summary" varchar,
  	"seasonal_guidance_safety_and_logistics_guidance" varchar,
  	"budget_estimate_provenance_and_estimate_disclaimer" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "itineraries_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"destinations_id" integer,
  	"businesses_id" integer
  );
  
  CREATE TABLE "_itinerary_trail_corridors_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"corridor_slug" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_itineraries_v_version_daily_stages_activities" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_itineraries_v_version_daily_stages_activities_locales" (
  	"activity" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_itineraries_v_version_daily_stages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"day_number" numeric,
  	"stage_distance_km" numeric,
  	"distance_provenance" "enum__itineraries_v_version_daily_stages_distance_provenance" DEFAULT 'corridor_measured',
  	"target_elevation_meters" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_itineraries_v_version_daily_stages_locales" (
  	"stage_title" varchar,
  	"overnight_base" varchar,
  	"estimated_travel_duration" varchar,
  	"transport_notes" varchar,
  	"road_and_trail_condition_note" varchar,
  	"accommodation_recommendation" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_itinerary_seasons_v" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_itinerary_season_v",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_itineraries_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_duration_category" "enum__itineraries_v_version_duration_category" DEFAULT 'two_day',
  	"version_duration_days" numeric DEFAULT 2,
  	"version_travel_style" "enum__itineraries_v_version_travel_style" DEFAULT 'cultural_heritage',
  	"version_primary_transport_mode" "enum__itineraries_v_version_primary_transport_mode" DEFAULT 'mixed_4x4_and_trek',
  	"version_total_estimated_distance_km" numeric,
  	"version_route_geometry_geo_json_line_string" jsonb,
  	"version_budget_estimate_estimated_per_person_etb" numeric,
  	"version_budget_estimate_estimated_per_person_usd" numeric,
  	"version_budget_estimate_illustrative_exchange_rate_etb_per_usd" numeric DEFAULT 125,
  	"version_budget_estimate_exchange_rate_config_date" varchar DEFAULT '2026-11-26',
  	"version_featured" boolean DEFAULT true,
  	"version_editorial_workflow_status" "enum__itineraries_v_version_editorial_workflow_status" DEFAULT 'approved',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__itineraries_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__itineraries_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_itineraries_v_locales" (
  	"version_title" varchar,
  	"version_tagline" varchar,
  	"version_summary" varchar,
  	"version_start_hub" varchar,
  	"version_end_hub" varchar,
  	"version_elevation_range_label" varchar,
  	"version_seasonal_guidance_best_season_summary" varchar,
  	"version_seasonal_guidance_safety_and_logistics_guidance" varchar,
  	"version_budget_estimate_provenance_and_estimate_disclaimer" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_itineraries_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"destinations_id" integer,
  	"businesses_id" integer
  );
  
  CREATE TABLE "practical_guides_key_takeaways" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "practical_guides_key_takeaways_locales" (
  	"takeaway" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "practical_guides_detailed_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "practical_guides_detailed_sections_locales" (
  	"heading" varchar,
  	"body" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "practical_guides" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"topic" "enum_practical_guides_topic",
  	"read_time_minutes" numeric DEFAULT 4,
  	"featured" boolean DEFAULT true,
  	"editorial_workflow_status" "enum_practical_guides_editorial_workflow_status" DEFAULT 'approved',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_practical_guides_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "practical_guides_locales" (
  	"title" varchar,
  	"summary" varchar,
  	"safety_or_etiquette_callout" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "practical_guides_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"destinations_id" integer
  );
  
  CREATE TABLE "_practical_guides_v_version_key_takeaways" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_practical_guides_v_version_key_takeaways_locales" (
  	"takeaway" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_practical_guides_v_version_detailed_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_practical_guides_v_version_detailed_sections_locales" (
  	"heading" varchar,
  	"body" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_practical_guides_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_topic" "enum__practical_guides_v_version_topic",
  	"version_read_time_minutes" numeric DEFAULT 4,
  	"version_featured" boolean DEFAULT true,
  	"version_editorial_workflow_status" "enum__practical_guides_v_version_editorial_workflow_status" DEFAULT 'approved',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__practical_guides_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__practical_guides_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_practical_guides_v_locales" (
  	"version_title" varchar,
  	"version_summary" varchar,
  	"version_safety_or_etiquette_callout" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_practical_guides_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"destinations_id" integer
  );
  
  CREATE TABLE "guide_booking_requests_requested_languages" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_guide_booking_requests_requested_languages",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "guide_booking_requests" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"reference_code" varchar NOT NULL,
  	"service_type" "enum_guide_booking_requests_service_type" NOT NULL,
  	"target_route_or_destination_slug" varchar NOT NULL,
  	"visitor_name" varchar NOT NULL,
  	"visitor_email" varchar NOT NULL,
  	"visitor_phone" varchar,
  	"preferred_locale" "enum_guide_booking_requests_preferred_locale" DEFAULT 'en' NOT NULL,
  	"target_start_date" varchar NOT NULL,
  	"duration_days" numeric DEFAULT 4 NOT NULL,
  	"party_size" numeric DEFAULT 2 NOT NULL,
  	"special_requirements" varchar NOT NULL,
  	"booking_status" "enum_guide_booking_requests_booking_status" DEFAULT 'unconfirmed_request' NOT NULL,
  	"integration_decision_note" varchar DEFAULT 'cal_diy_evaluated_optional_webhook_supported_core_flow_is_unconfirmed_bureau_request',
  	"security_meta_client_ip_hash" varchar,
  	"security_meta_unconfirmed_disclaimer_acknowledged" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "audit_logs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"action_type" "enum_audit_logs_action_type" NOT NULL,
  	"target_collection" "enum_audit_logs_target_collection" NOT NULL,
  	"target_document_slug" varchar NOT NULL,
  	"actor_role" "enum_audit_logs_actor_role" DEFAULT 'editor' NOT NULL,
  	"actor_email" varchar,
  	"previous_status" varchar,
  	"new_status" varchar,
  	"summary" varchar NOT NULL,
  	"metadata" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_jobs_log" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"executed_at" timestamp(3) with time zone NOT NULL,
  	"completed_at" timestamp(3) with time zone NOT NULL,
  	"task_slug" "enum_payload_jobs_log_task_slug" NOT NULL,
  	"task_i_d" varchar NOT NULL,
  	"input" jsonb,
  	"output" jsonb,
  	"state" "enum_payload_jobs_log_state" NOT NULL,
  	"error" jsonb
  );
  
  CREATE TABLE "payload_jobs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"input" jsonb,
  	"completed_at" timestamp(3) with time zone,
  	"total_tried" numeric DEFAULT 0,
  	"has_error" boolean DEFAULT false,
  	"error" jsonb,
  	"task_slug" "enum_payload_jobs_task_slug",
  	"queue" varchar DEFAULT 'default',
  	"wait_until" timestamp(3) with time zone,
  	"processing" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer,
  	"media_id" integer,
  	"categories_id" integer,
  	"destinations_id" integer,
  	"stories_id" integer,
  	"events_id" integer,
  	"businesses_id" integer,
  	"business_inquiries_id" integer,
  	"itineraries_id" integer,
  	"practical_guides_id" integer,
  	"guide_booking_requests_id" integer,
  	"audit_logs_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_locales" ADD CONSTRAINT "media_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "categories_locales" ADD CONSTRAINT "categories_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "categories_locales" ADD CONSTRAINT "categories_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "destinations_gallery" ADD CONSTRAINT "destinations_gallery_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "destinations_gallery" ADD CONSTRAINT "destinations_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."destinations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "destinations_gallery_locales" ADD CONSTRAINT "destinations_gallery_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."destinations_gallery"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "destinations_highlights" ADD CONSTRAINT "destinations_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."destinations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "destinations_highlights_locales" ADD CONSTRAINT "destinations_highlights_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."destinations_highlights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "destinations_activities" ADD CONSTRAINT "destinations_activities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."destinations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "destinations_activities_locales" ADD CONSTRAINT "destinations_activities_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."destinations_activities"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "destinations_practical_tips" ADD CONSTRAINT "destinations_practical_tips_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."destinations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "destinations_practical_tips_locales" ADD CONSTRAINT "destinations_practical_tips_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."destinations_practical_tips"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "destinations" ADD CONSTRAINT "destinations_hero_media_id_media_id_fk" FOREIGN KEY ("hero_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "destinations_locales" ADD CONSTRAINT "destinations_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "destinations_locales" ADD CONSTRAINT "destinations_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."destinations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_destinations_v_version_gallery" ADD CONSTRAINT "_destinations_v_version_gallery_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_destinations_v_version_gallery" ADD CONSTRAINT "_destinations_v_version_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_destinations_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_destinations_v_version_gallery_locales" ADD CONSTRAINT "_destinations_v_version_gallery_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_destinations_v_version_gallery"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_destinations_v_version_highlights" ADD CONSTRAINT "_destinations_v_version_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_destinations_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_destinations_v_version_highlights_locales" ADD CONSTRAINT "_destinations_v_version_highlights_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_destinations_v_version_highlights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_destinations_v_version_activities" ADD CONSTRAINT "_destinations_v_version_activities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_destinations_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_destinations_v_version_activities_locales" ADD CONSTRAINT "_destinations_v_version_activities_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_destinations_v_version_activities"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_destinations_v_version_practical_tips" ADD CONSTRAINT "_destinations_v_version_practical_tips_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_destinations_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_destinations_v_version_practical_tips_locales" ADD CONSTRAINT "_destinations_v_version_practical_tips_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_destinations_v_version_practical_tips"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_destinations_v" ADD CONSTRAINT "_destinations_v_parent_id_destinations_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."destinations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_destinations_v" ADD CONSTRAINT "_destinations_v_version_hero_media_id_media_id_fk" FOREIGN KEY ("version_hero_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_destinations_v_locales" ADD CONSTRAINT "_destinations_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_destinations_v_locales" ADD CONSTRAINT "_destinations_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_destinations_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "stories_body_paragraphs" ADD CONSTRAINT "stories_body_paragraphs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."stories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "stories_body_paragraphs_locales" ADD CONSTRAINT "stories_body_paragraphs_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."stories_body_paragraphs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "stories_locales" ADD CONSTRAINT "stories_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "stories_locales" ADD CONSTRAINT "stories_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."stories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "stories_rels" ADD CONSTRAINT "stories_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."stories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "stories_rels" ADD CONSTRAINT "stories_rels_destinations_fk" FOREIGN KEY ("destinations_id") REFERENCES "public"."destinations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_stories_v_version_body_paragraphs" ADD CONSTRAINT "_stories_v_version_body_paragraphs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_stories_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_stories_v_version_body_paragraphs_locales" ADD CONSTRAINT "_stories_v_version_body_paragraphs_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_stories_v_version_body_paragraphs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_stories_v" ADD CONSTRAINT "_stories_v_parent_id_stories_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."stories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_stories_v_locales" ADD CONSTRAINT "_stories_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_stories_v_locales" ADD CONSTRAINT "_stories_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_stories_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_stories_v_rels" ADD CONSTRAINT "_stories_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_stories_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_stories_v_rels" ADD CONSTRAINT "_stories_v_rels_destinations_fk" FOREIGN KEY ("destinations_id") REFERENCES "public"."destinations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_locales" ADD CONSTRAINT "events_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events_locales" ADD CONSTRAINT "events_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v" ADD CONSTRAINT "_events_v_parent_id_events_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_events_v_locales" ADD CONSTRAINT "_events_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_events_v_locales" ADD CONSTRAINT "_events_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_languages_spoken" ADD CONSTRAINT "businesses_languages_spoken_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_services_offered" ADD CONSTRAINT "businesses_services_offered_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_services_offered_locales" ADD CONSTRAINT "businesses_services_offered_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses_services_offered"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_gallery" ADD CONSTRAINT "businesses_gallery_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "businesses_gallery" ADD CONSTRAINT "businesses_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_gallery_locales" ADD CONSTRAINT "businesses_gallery_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses_gallery"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses" ADD CONSTRAINT "businesses_hero_media_id_media_id_fk" FOREIGN KEY ("hero_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "businesses" ADD CONSTRAINT "businesses_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "businesses_locales" ADD CONSTRAINT "businesses_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "businesses_locales" ADD CONSTRAINT "businesses_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_rels" ADD CONSTRAINT "businesses_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "businesses_rels" ADD CONSTRAINT "businesses_rels_destinations_fk" FOREIGN KEY ("destinations_id") REFERENCES "public"."destinations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_languages_spoken" ADD CONSTRAINT "_businesses_v_version_languages_spoken_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_services_offered" ADD CONSTRAINT "_businesses_v_version_services_offered_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_services_offered_locales" ADD CONSTRAINT "_businesses_v_version_services_offered_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v_version_services_offered"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_gallery" ADD CONSTRAINT "_businesses_v_version_gallery_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_gallery" ADD CONSTRAINT "_businesses_v_version_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_version_gallery_locales" ADD CONSTRAINT "_businesses_v_version_gallery_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v_version_gallery"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v" ADD CONSTRAINT "_businesses_v_parent_id_businesses_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."businesses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_businesses_v" ADD CONSTRAINT "_businesses_v_version_hero_media_id_media_id_fk" FOREIGN KEY ("version_hero_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_businesses_v" ADD CONSTRAINT "_businesses_v_version_owner_id_users_id_fk" FOREIGN KEY ("version_owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_businesses_v_locales" ADD CONSTRAINT "_businesses_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_businesses_v_locales" ADD CONSTRAINT "_businesses_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_rels" ADD CONSTRAINT "_businesses_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_businesses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_businesses_v_rels" ADD CONSTRAINT "_businesses_v_rels_destinations_fk" FOREIGN KEY ("destinations_id") REFERENCES "public"."destinations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "business_inquiries" ADD CONSTRAINT "business_inquiries_business_id_businesses_id_fk" FOREIGN KEY ("business_id") REFERENCES "public"."businesses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "business_inquiries" ADD CONSTRAINT "business_inquiries_business_owner_id_users_id_fk" FOREIGN KEY ("business_owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "itinerary_trail_corridors" ADD CONSTRAINT "itinerary_trail_corridors_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."itineraries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "itineraries_daily_stages_activities" ADD CONSTRAINT "itineraries_daily_stages_activities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."itineraries_daily_stages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "itineraries_daily_stages_activities_locales" ADD CONSTRAINT "itineraries_daily_stages_activities_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."itineraries_daily_stages_activities"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "itineraries_daily_stages" ADD CONSTRAINT "itineraries_daily_stages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."itineraries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "itineraries_daily_stages_locales" ADD CONSTRAINT "itineraries_daily_stages_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."itineraries_daily_stages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "itinerary_seasons" ADD CONSTRAINT "itinerary_seasons_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."itineraries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "itineraries_locales" ADD CONSTRAINT "itineraries_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "itineraries_locales" ADD CONSTRAINT "itineraries_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."itineraries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "itineraries_rels" ADD CONSTRAINT "itineraries_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."itineraries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "itineraries_rels" ADD CONSTRAINT "itineraries_rels_destinations_fk" FOREIGN KEY ("destinations_id") REFERENCES "public"."destinations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "itineraries_rels" ADD CONSTRAINT "itineraries_rels_businesses_fk" FOREIGN KEY ("businesses_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_itinerary_trail_corridors_v" ADD CONSTRAINT "_itinerary_trail_corridors_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_itineraries_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_itineraries_v_version_daily_stages_activities" ADD CONSTRAINT "_itineraries_v_version_daily_stages_activities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_itineraries_v_version_daily_stages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_itineraries_v_version_daily_stages_activities_locales" ADD CONSTRAINT "_itineraries_v_version_daily_stages_activities_locales_pa_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_itineraries_v_version_daily_stages_activities"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_itineraries_v_version_daily_stages" ADD CONSTRAINT "_itineraries_v_version_daily_stages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_itineraries_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_itineraries_v_version_daily_stages_locales" ADD CONSTRAINT "_itineraries_v_version_daily_stages_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_itineraries_v_version_daily_stages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_itinerary_seasons_v" ADD CONSTRAINT "_itinerary_seasons_v_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_itineraries_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_itineraries_v" ADD CONSTRAINT "_itineraries_v_parent_id_itineraries_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."itineraries"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_itineraries_v_locales" ADD CONSTRAINT "_itineraries_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_itineraries_v_locales" ADD CONSTRAINT "_itineraries_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_itineraries_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_itineraries_v_rels" ADD CONSTRAINT "_itineraries_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_itineraries_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_itineraries_v_rels" ADD CONSTRAINT "_itineraries_v_rels_destinations_fk" FOREIGN KEY ("destinations_id") REFERENCES "public"."destinations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_itineraries_v_rels" ADD CONSTRAINT "_itineraries_v_rels_businesses_fk" FOREIGN KEY ("businesses_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "practical_guides_key_takeaways" ADD CONSTRAINT "practical_guides_key_takeaways_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."practical_guides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "practical_guides_key_takeaways_locales" ADD CONSTRAINT "practical_guides_key_takeaways_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."practical_guides_key_takeaways"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "practical_guides_detailed_sections" ADD CONSTRAINT "practical_guides_detailed_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."practical_guides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "practical_guides_detailed_sections_locales" ADD CONSTRAINT "practical_guides_detailed_sections_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."practical_guides_detailed_sections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "practical_guides_locales" ADD CONSTRAINT "practical_guides_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "practical_guides_locales" ADD CONSTRAINT "practical_guides_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."practical_guides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "practical_guides_rels" ADD CONSTRAINT "practical_guides_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."practical_guides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "practical_guides_rels" ADD CONSTRAINT "practical_guides_rels_destinations_fk" FOREIGN KEY ("destinations_id") REFERENCES "public"."destinations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_practical_guides_v_version_key_takeaways" ADD CONSTRAINT "_practical_guides_v_version_key_takeaways_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_practical_guides_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_practical_guides_v_version_key_takeaways_locales" ADD CONSTRAINT "_practical_guides_v_version_key_takeaways_locales_parent__fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_practical_guides_v_version_key_takeaways"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_practical_guides_v_version_detailed_sections" ADD CONSTRAINT "_practical_guides_v_version_detailed_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_practical_guides_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_practical_guides_v_version_detailed_sections_locales" ADD CONSTRAINT "_practical_guides_v_version_detailed_sections_locales_par_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_practical_guides_v_version_detailed_sections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_practical_guides_v" ADD CONSTRAINT "_practical_guides_v_parent_id_practical_guides_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."practical_guides"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_practical_guides_v_locales" ADD CONSTRAINT "_practical_guides_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_practical_guides_v_locales" ADD CONSTRAINT "_practical_guides_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_practical_guides_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_practical_guides_v_rels" ADD CONSTRAINT "_practical_guides_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_practical_guides_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_practical_guides_v_rels" ADD CONSTRAINT "_practical_guides_v_rels_destinations_fk" FOREIGN KEY ("destinations_id") REFERENCES "public"."destinations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "guide_booking_requests_requested_languages" ADD CONSTRAINT "guide_booking_requests_requested_languages_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."guide_booking_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_jobs_log" ADD CONSTRAINT "payload_jobs_log_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."payload_jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_destinations_fk" FOREIGN KEY ("destinations_id") REFERENCES "public"."destinations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_stories_fk" FOREIGN KEY ("stories_id") REFERENCES "public"."stories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_businesses_fk" FOREIGN KEY ("businesses_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_business_inquiries_fk" FOREIGN KEY ("business_inquiries_id") REFERENCES "public"."business_inquiries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_itineraries_fk" FOREIGN KEY ("itineraries_id") REFERENCES "public"."itineraries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_practical_guides_fk" FOREIGN KEY ("practical_guides_id") REFERENCES "public"."practical_guides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_guide_booking_requests_fk" FOREIGN KEY ("guide_booking_requests_id") REFERENCES "public"."guide_booking_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_audit_logs_fk" FOREIGN KEY ("audit_logs_id") REFERENCES "public"."audit_logs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "media" USING btree ("sizes_thumbnail_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_hero_sizes_hero_filename_idx" ON "media" USING btree ("sizes_hero_filename");
  CREATE UNIQUE INDEX "media_locales_locale_parent_id_unique" ON "media_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "media_locales_parent_id_idx" ON "media_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "categories_slug_idx" ON "categories" USING btree ("slug");
  CREATE INDEX "categories_updated_at_idx" ON "categories" USING btree ("updated_at");
  CREATE INDEX "categories_created_at_idx" ON "categories" USING btree ("created_at");
  CREATE INDEX "categories_meta_meta_image_idx" ON "categories_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "categories_locales_locale_parent_id_unique" ON "categories_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "categories_locales_parent_id_idx" ON "categories_locales" USING btree ("_parent_id");
  CREATE INDEX "destinations_gallery_order_idx" ON "destinations_gallery" USING btree ("_order");
  CREATE INDEX "destinations_gallery_parent_id_idx" ON "destinations_gallery" USING btree ("_parent_id");
  CREATE INDEX "destinations_gallery_media_idx" ON "destinations_gallery" USING btree ("media_id");
  CREATE UNIQUE INDEX "destinations_gallery_locales_locale_parent_id_unique" ON "destinations_gallery_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "destinations_gallery_locales_parent_id_idx" ON "destinations_gallery_locales" USING btree ("_parent_id");
  CREATE INDEX "destinations_highlights_order_idx" ON "destinations_highlights" USING btree ("_order");
  CREATE INDEX "destinations_highlights_parent_id_idx" ON "destinations_highlights" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "destinations_highlights_locales_locale_parent_id_unique" ON "destinations_highlights_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "destinations_highlights_locales_parent_id_idx" ON "destinations_highlights_locales" USING btree ("_parent_id");
  CREATE INDEX "destinations_activities_order_idx" ON "destinations_activities" USING btree ("_order");
  CREATE INDEX "destinations_activities_parent_id_idx" ON "destinations_activities" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "destinations_activities_locales_locale_parent_id_unique" ON "destinations_activities_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "destinations_activities_locales_parent_id_idx" ON "destinations_activities_locales" USING btree ("_parent_id");
  CREATE INDEX "destinations_practical_tips_order_idx" ON "destinations_practical_tips" USING btree ("_order");
  CREATE INDEX "destinations_practical_tips_parent_id_idx" ON "destinations_practical_tips" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "destinations_practical_tips_locales_locale_parent_id_unique" ON "destinations_practical_tips_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "destinations_practical_tips_locales_parent_id_idx" ON "destinations_practical_tips_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "destinations_slug_idx" ON "destinations" USING btree ("slug");
  CREATE INDEX "destinations_hero_media_idx" ON "destinations" USING btree ("hero_media_id");
  CREATE INDEX "destinations_updated_at_idx" ON "destinations" USING btree ("updated_at");
  CREATE INDEX "destinations_created_at_idx" ON "destinations" USING btree ("created_at");
  CREATE INDEX "destinations__status_idx" ON "destinations" USING btree ("_status");
  CREATE INDEX "destinations_meta_meta_image_idx" ON "destinations_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "destinations_locales_locale_parent_id_unique" ON "destinations_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "destinations_locales_parent_id_idx" ON "destinations_locales" USING btree ("_parent_id");
  CREATE INDEX "_destinations_v_version_gallery_order_idx" ON "_destinations_v_version_gallery" USING btree ("_order");
  CREATE INDEX "_destinations_v_version_gallery_parent_id_idx" ON "_destinations_v_version_gallery" USING btree ("_parent_id");
  CREATE INDEX "_destinations_v_version_gallery_media_idx" ON "_destinations_v_version_gallery" USING btree ("media_id");
  CREATE UNIQUE INDEX "_destinations_v_version_gallery_locales_locale_parent_id_uni" ON "_destinations_v_version_gallery_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_destinations_v_version_gallery_locales_parent_id_idx" ON "_destinations_v_version_gallery_locales" USING btree ("_parent_id");
  CREATE INDEX "_destinations_v_version_highlights_order_idx" ON "_destinations_v_version_highlights" USING btree ("_order");
  CREATE INDEX "_destinations_v_version_highlights_parent_id_idx" ON "_destinations_v_version_highlights" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_destinations_v_version_highlights_locales_locale_parent_id_" ON "_destinations_v_version_highlights_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_destinations_v_version_highlights_locales_parent_id_idx" ON "_destinations_v_version_highlights_locales" USING btree ("_parent_id");
  CREATE INDEX "_destinations_v_version_activities_order_idx" ON "_destinations_v_version_activities" USING btree ("_order");
  CREATE INDEX "_destinations_v_version_activities_parent_id_idx" ON "_destinations_v_version_activities" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_destinations_v_version_activities_locales_locale_parent_id_" ON "_destinations_v_version_activities_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_destinations_v_version_activities_locales_parent_id_idx" ON "_destinations_v_version_activities_locales" USING btree ("_parent_id");
  CREATE INDEX "_destinations_v_version_practical_tips_order_idx" ON "_destinations_v_version_practical_tips" USING btree ("_order");
  CREATE INDEX "_destinations_v_version_practical_tips_parent_id_idx" ON "_destinations_v_version_practical_tips" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_destinations_v_version_practical_tips_locales_locale_parent" ON "_destinations_v_version_practical_tips_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_destinations_v_version_practical_tips_locales_parent_id_idx" ON "_destinations_v_version_practical_tips_locales" USING btree ("_parent_id");
  CREATE INDEX "_destinations_v_parent_idx" ON "_destinations_v" USING btree ("parent_id");
  CREATE INDEX "_destinations_v_version_version_slug_idx" ON "_destinations_v" USING btree ("version_slug");
  CREATE INDEX "_destinations_v_version_version_hero_media_idx" ON "_destinations_v" USING btree ("version_hero_media_id");
  CREATE INDEX "_destinations_v_version_version_updated_at_idx" ON "_destinations_v" USING btree ("version_updated_at");
  CREATE INDEX "_destinations_v_version_version_created_at_idx" ON "_destinations_v" USING btree ("version_created_at");
  CREATE INDEX "_destinations_v_version_version__status_idx" ON "_destinations_v" USING btree ("version__status");
  CREATE INDEX "_destinations_v_created_at_idx" ON "_destinations_v" USING btree ("created_at");
  CREATE INDEX "_destinations_v_updated_at_idx" ON "_destinations_v" USING btree ("updated_at");
  CREATE INDEX "_destinations_v_snapshot_idx" ON "_destinations_v" USING btree ("snapshot");
  CREATE INDEX "_destinations_v_published_locale_idx" ON "_destinations_v" USING btree ("published_locale");
  CREATE INDEX "_destinations_v_latest_idx" ON "_destinations_v" USING btree ("latest");
  CREATE INDEX "_destinations_v_autosave_idx" ON "_destinations_v" USING btree ("autosave");
  CREATE INDEX "_destinations_v_version_meta_version_meta_image_idx" ON "_destinations_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_destinations_v_locales_locale_parent_id_unique" ON "_destinations_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_destinations_v_locales_parent_id_idx" ON "_destinations_v_locales" USING btree ("_parent_id");
  CREATE INDEX "stories_body_paragraphs_order_idx" ON "stories_body_paragraphs" USING btree ("_order");
  CREATE INDEX "stories_body_paragraphs_parent_id_idx" ON "stories_body_paragraphs" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "stories_body_paragraphs_locales_locale_parent_id_unique" ON "stories_body_paragraphs_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "stories_body_paragraphs_locales_parent_id_idx" ON "stories_body_paragraphs_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "stories_slug_idx" ON "stories" USING btree ("slug");
  CREATE INDEX "stories_updated_at_idx" ON "stories" USING btree ("updated_at");
  CREATE INDEX "stories_created_at_idx" ON "stories" USING btree ("created_at");
  CREATE INDEX "stories__status_idx" ON "stories" USING btree ("_status");
  CREATE INDEX "stories_meta_meta_image_idx" ON "stories_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "stories_locales_locale_parent_id_unique" ON "stories_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "stories_locales_parent_id_idx" ON "stories_locales" USING btree ("_parent_id");
  CREATE INDEX "stories_rels_order_idx" ON "stories_rels" USING btree ("order");
  CREATE INDEX "stories_rels_parent_idx" ON "stories_rels" USING btree ("parent_id");
  CREATE INDEX "stories_rels_path_idx" ON "stories_rels" USING btree ("path");
  CREATE INDEX "stories_rels_destinations_id_idx" ON "stories_rels" USING btree ("destinations_id");
  CREATE INDEX "_stories_v_version_body_paragraphs_order_idx" ON "_stories_v_version_body_paragraphs" USING btree ("_order");
  CREATE INDEX "_stories_v_version_body_paragraphs_parent_id_idx" ON "_stories_v_version_body_paragraphs" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_stories_v_version_body_paragraphs_locales_locale_parent_id_" ON "_stories_v_version_body_paragraphs_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_stories_v_version_body_paragraphs_locales_parent_id_idx" ON "_stories_v_version_body_paragraphs_locales" USING btree ("_parent_id");
  CREATE INDEX "_stories_v_parent_idx" ON "_stories_v" USING btree ("parent_id");
  CREATE INDEX "_stories_v_version_version_slug_idx" ON "_stories_v" USING btree ("version_slug");
  CREATE INDEX "_stories_v_version_version_updated_at_idx" ON "_stories_v" USING btree ("version_updated_at");
  CREATE INDEX "_stories_v_version_version_created_at_idx" ON "_stories_v" USING btree ("version_created_at");
  CREATE INDEX "_stories_v_version_version__status_idx" ON "_stories_v" USING btree ("version__status");
  CREATE INDEX "_stories_v_created_at_idx" ON "_stories_v" USING btree ("created_at");
  CREATE INDEX "_stories_v_updated_at_idx" ON "_stories_v" USING btree ("updated_at");
  CREATE INDEX "_stories_v_snapshot_idx" ON "_stories_v" USING btree ("snapshot");
  CREATE INDEX "_stories_v_published_locale_idx" ON "_stories_v" USING btree ("published_locale");
  CREATE INDEX "_stories_v_latest_idx" ON "_stories_v" USING btree ("latest");
  CREATE INDEX "_stories_v_autosave_idx" ON "_stories_v" USING btree ("autosave");
  CREATE INDEX "_stories_v_version_meta_version_meta_image_idx" ON "_stories_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_stories_v_locales_locale_parent_id_unique" ON "_stories_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_stories_v_locales_parent_id_idx" ON "_stories_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_stories_v_rels_order_idx" ON "_stories_v_rels" USING btree ("order");
  CREATE INDEX "_stories_v_rels_parent_idx" ON "_stories_v_rels" USING btree ("parent_id");
  CREATE INDEX "_stories_v_rels_path_idx" ON "_stories_v_rels" USING btree ("path");
  CREATE INDEX "_stories_v_rels_destinations_id_idx" ON "_stories_v_rels" USING btree ("destinations_id");
  CREATE UNIQUE INDEX "events_slug_idx" ON "events" USING btree ("slug");
  CREATE INDEX "events_updated_at_idx" ON "events" USING btree ("updated_at");
  CREATE INDEX "events_created_at_idx" ON "events" USING btree ("created_at");
  CREATE INDEX "events__status_idx" ON "events" USING btree ("_status");
  CREATE INDEX "events_meta_meta_image_idx" ON "events_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "events_locales_locale_parent_id_unique" ON "events_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "events_locales_parent_id_idx" ON "events_locales" USING btree ("_parent_id");
  CREATE INDEX "_events_v_parent_idx" ON "_events_v" USING btree ("parent_id");
  CREATE INDEX "_events_v_version_version_slug_idx" ON "_events_v" USING btree ("version_slug");
  CREATE INDEX "_events_v_version_version_updated_at_idx" ON "_events_v" USING btree ("version_updated_at");
  CREATE INDEX "_events_v_version_version_created_at_idx" ON "_events_v" USING btree ("version_created_at");
  CREATE INDEX "_events_v_version_version__status_idx" ON "_events_v" USING btree ("version__status");
  CREATE INDEX "_events_v_created_at_idx" ON "_events_v" USING btree ("created_at");
  CREATE INDEX "_events_v_updated_at_idx" ON "_events_v" USING btree ("updated_at");
  CREATE INDEX "_events_v_snapshot_idx" ON "_events_v" USING btree ("snapshot");
  CREATE INDEX "_events_v_published_locale_idx" ON "_events_v" USING btree ("published_locale");
  CREATE INDEX "_events_v_latest_idx" ON "_events_v" USING btree ("latest");
  CREATE INDEX "_events_v_version_meta_version_meta_image_idx" ON "_events_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_events_v_locales_locale_parent_id_unique" ON "_events_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_events_v_locales_parent_id_idx" ON "_events_v_locales" USING btree ("_parent_id");
  CREATE INDEX "businesses_languages_spoken_order_idx" ON "businesses_languages_spoken" USING btree ("order");
  CREATE INDEX "businesses_languages_spoken_parent_idx" ON "businesses_languages_spoken" USING btree ("parent_id");
  CREATE INDEX "businesses_services_offered_order_idx" ON "businesses_services_offered" USING btree ("_order");
  CREATE INDEX "businesses_services_offered_parent_id_idx" ON "businesses_services_offered" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "businesses_services_offered_locales_locale_parent_id_unique" ON "businesses_services_offered_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "businesses_services_offered_locales_parent_id_idx" ON "businesses_services_offered_locales" USING btree ("_parent_id");
  CREATE INDEX "businesses_gallery_order_idx" ON "businesses_gallery" USING btree ("_order");
  CREATE INDEX "businesses_gallery_parent_id_idx" ON "businesses_gallery" USING btree ("_parent_id");
  CREATE INDEX "businesses_gallery_media_idx" ON "businesses_gallery" USING btree ("media_id");
  CREATE UNIQUE INDEX "businesses_gallery_locales_locale_parent_id_unique" ON "businesses_gallery_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "businesses_gallery_locales_parent_id_idx" ON "businesses_gallery_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "businesses_slug_idx" ON "businesses" USING btree ("slug");
  CREATE INDEX "businesses_business_type_idx" ON "businesses" USING btree ("business_type");
  CREATE INDEX "businesses_location_location_location_point_idx" ON "businesses" USING btree ("location_location_point");
  CREATE INDEX "businesses_hero_media_idx" ON "businesses" USING btree ("hero_media_id");
  CREATE INDEX "businesses_owner_idx" ON "businesses" USING btree ("owner_id");
  CREATE INDEX "businesses_updated_at_idx" ON "businesses" USING btree ("updated_at");
  CREATE INDEX "businesses_created_at_idx" ON "businesses" USING btree ("created_at");
  CREATE INDEX "businesses__status_idx" ON "businesses" USING btree ("_status");
  CREATE INDEX "businesses_meta_meta_image_idx" ON "businesses_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "businesses_locales_locale_parent_id_unique" ON "businesses_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "businesses_locales_parent_id_idx" ON "businesses_locales" USING btree ("_parent_id");
  CREATE INDEX "businesses_rels_order_idx" ON "businesses_rels" USING btree ("order");
  CREATE INDEX "businesses_rels_parent_idx" ON "businesses_rels" USING btree ("parent_id");
  CREATE INDEX "businesses_rels_path_idx" ON "businesses_rels" USING btree ("path");
  CREATE INDEX "businesses_rels_destinations_id_idx" ON "businesses_rels" USING btree ("destinations_id");
  CREATE INDEX "_businesses_v_version_languages_spoken_order_idx" ON "_businesses_v_version_languages_spoken" USING btree ("order");
  CREATE INDEX "_businesses_v_version_languages_spoken_parent_idx" ON "_businesses_v_version_languages_spoken" USING btree ("parent_id");
  CREATE INDEX "_businesses_v_version_services_offered_order_idx" ON "_businesses_v_version_services_offered" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_services_offered_parent_id_idx" ON "_businesses_v_version_services_offered" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_businesses_v_version_services_offered_locales_locale_parent" ON "_businesses_v_version_services_offered_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_businesses_v_version_services_offered_locales_parent_id_idx" ON "_businesses_v_version_services_offered_locales" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_gallery_order_idx" ON "_businesses_v_version_gallery" USING btree ("_order");
  CREATE INDEX "_businesses_v_version_gallery_parent_id_idx" ON "_businesses_v_version_gallery" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_version_gallery_media_idx" ON "_businesses_v_version_gallery" USING btree ("media_id");
  CREATE UNIQUE INDEX "_businesses_v_version_gallery_locales_locale_parent_id_uniqu" ON "_businesses_v_version_gallery_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_businesses_v_version_gallery_locales_parent_id_idx" ON "_businesses_v_version_gallery_locales" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_parent_idx" ON "_businesses_v" USING btree ("parent_id");
  CREATE INDEX "_businesses_v_version_version_slug_idx" ON "_businesses_v" USING btree ("version_slug");
  CREATE INDEX "_businesses_v_version_version_business_type_idx" ON "_businesses_v" USING btree ("version_business_type");
  CREATE INDEX "_businesses_v_version_location_version_location_location_idx" ON "_businesses_v" USING btree ("version_location_location_point");
  CREATE INDEX "_businesses_v_version_version_hero_media_idx" ON "_businesses_v" USING btree ("version_hero_media_id");
  CREATE INDEX "_businesses_v_version_version_owner_idx" ON "_businesses_v" USING btree ("version_owner_id");
  CREATE INDEX "_businesses_v_version_version_updated_at_idx" ON "_businesses_v" USING btree ("version_updated_at");
  CREATE INDEX "_businesses_v_version_version_created_at_idx" ON "_businesses_v" USING btree ("version_created_at");
  CREATE INDEX "_businesses_v_version_version__status_idx" ON "_businesses_v" USING btree ("version__status");
  CREATE INDEX "_businesses_v_created_at_idx" ON "_businesses_v" USING btree ("created_at");
  CREATE INDEX "_businesses_v_updated_at_idx" ON "_businesses_v" USING btree ("updated_at");
  CREATE INDEX "_businesses_v_snapshot_idx" ON "_businesses_v" USING btree ("snapshot");
  CREATE INDEX "_businesses_v_published_locale_idx" ON "_businesses_v" USING btree ("published_locale");
  CREATE INDEX "_businesses_v_latest_idx" ON "_businesses_v" USING btree ("latest");
  CREATE INDEX "_businesses_v_autosave_idx" ON "_businesses_v" USING btree ("autosave");
  CREATE INDEX "_businesses_v_version_meta_version_meta_image_idx" ON "_businesses_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_businesses_v_locales_locale_parent_id_unique" ON "_businesses_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_businesses_v_locales_parent_id_idx" ON "_businesses_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_businesses_v_rels_order_idx" ON "_businesses_v_rels" USING btree ("order");
  CREATE INDEX "_businesses_v_rels_parent_idx" ON "_businesses_v_rels" USING btree ("parent_id");
  CREATE INDEX "_businesses_v_rels_path_idx" ON "_businesses_v_rels" USING btree ("path");
  CREATE INDEX "_businesses_v_rels_destinations_id_idx" ON "_businesses_v_rels" USING btree ("destinations_id");
  CREATE UNIQUE INDEX "business_inquiries_reference_code_idx" ON "business_inquiries" USING btree ("reference_code");
  CREATE INDEX "business_inquiries_business_idx" ON "business_inquiries" USING btree ("business_id");
  CREATE INDEX "business_inquiries_business_slug_idx" ON "business_inquiries" USING btree ("business_slug");
  CREATE INDEX "business_inquiries_business_owner_idx" ON "business_inquiries" USING btree ("business_owner_id");
  CREATE INDEX "business_inquiries_status_idx" ON "business_inquiries" USING btree ("status");
  CREATE INDEX "business_inquiries_updated_at_idx" ON "business_inquiries" USING btree ("updated_at");
  CREATE INDEX "business_inquiries_created_at_idx" ON "business_inquiries" USING btree ("created_at");
  CREATE INDEX "itinerary_trail_corridors_order_idx" ON "itinerary_trail_corridors" USING btree ("_order");
  CREATE INDEX "itinerary_trail_corridors_parent_id_idx" ON "itinerary_trail_corridors" USING btree ("_parent_id");
  CREATE INDEX "itineraries_daily_stages_activities_order_idx" ON "itineraries_daily_stages_activities" USING btree ("_order");
  CREATE INDEX "itineraries_daily_stages_activities_parent_id_idx" ON "itineraries_daily_stages_activities" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "itineraries_daily_stages_activities_locales_locale_parent_id" ON "itineraries_daily_stages_activities_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "itineraries_daily_stages_activities_locales_parent_id_idx" ON "itineraries_daily_stages_activities_locales" USING btree ("_parent_id");
  CREATE INDEX "itineraries_daily_stages_order_idx" ON "itineraries_daily_stages" USING btree ("_order");
  CREATE INDEX "itineraries_daily_stages_parent_id_idx" ON "itineraries_daily_stages" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "itineraries_daily_stages_locales_locale_parent_id_unique" ON "itineraries_daily_stages_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "itineraries_daily_stages_locales_parent_id_idx" ON "itineraries_daily_stages_locales" USING btree ("_parent_id");
  CREATE INDEX "itinerary_seasons_order_idx" ON "itinerary_seasons" USING btree ("order");
  CREATE INDEX "itinerary_seasons_parent_idx" ON "itinerary_seasons" USING btree ("parent_id");
  CREATE UNIQUE INDEX "itineraries_slug_idx" ON "itineraries" USING btree ("slug");
  CREATE INDEX "itineraries_duration_category_idx" ON "itineraries" USING btree ("duration_category");
  CREATE INDEX "itineraries_travel_style_idx" ON "itineraries" USING btree ("travel_style");
  CREATE INDEX "itineraries_updated_at_idx" ON "itineraries" USING btree ("updated_at");
  CREATE INDEX "itineraries_created_at_idx" ON "itineraries" USING btree ("created_at");
  CREATE INDEX "itineraries__status_idx" ON "itineraries" USING btree ("_status");
  CREATE INDEX "itineraries_meta_meta_image_idx" ON "itineraries_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "itineraries_locales_locale_parent_id_unique" ON "itineraries_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "itineraries_locales_parent_id_idx" ON "itineraries_locales" USING btree ("_parent_id");
  CREATE INDEX "itineraries_rels_order_idx" ON "itineraries_rels" USING btree ("order");
  CREATE INDEX "itineraries_rels_parent_idx" ON "itineraries_rels" USING btree ("parent_id");
  CREATE INDEX "itineraries_rels_path_idx" ON "itineraries_rels" USING btree ("path");
  CREATE INDEX "itineraries_rels_destinations_id_idx" ON "itineraries_rels" USING btree ("destinations_id");
  CREATE INDEX "itineraries_rels_businesses_id_idx" ON "itineraries_rels" USING btree ("businesses_id");
  CREATE INDEX "_itinerary_trail_corridors_v_order_idx" ON "_itinerary_trail_corridors_v" USING btree ("_order");
  CREATE INDEX "_itinerary_trail_corridors_v_parent_id_idx" ON "_itinerary_trail_corridors_v" USING btree ("_parent_id");
  CREATE INDEX "_itineraries_v_version_daily_stages_activities_order_idx" ON "_itineraries_v_version_daily_stages_activities" USING btree ("_order");
  CREATE INDEX "_itineraries_v_version_daily_stages_activities_parent_id_idx" ON "_itineraries_v_version_daily_stages_activities" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_itineraries_v_version_daily_stages_activities_locales_local" ON "_itineraries_v_version_daily_stages_activities_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_itineraries_v_version_daily_stages_activities_locales_p_idx" ON "_itineraries_v_version_daily_stages_activities_locales" USING btree ("_parent_id");
  CREATE INDEX "_itineraries_v_version_daily_stages_order_idx" ON "_itineraries_v_version_daily_stages" USING btree ("_order");
  CREATE INDEX "_itineraries_v_version_daily_stages_parent_id_idx" ON "_itineraries_v_version_daily_stages" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_itineraries_v_version_daily_stages_locales_locale_parent_id" ON "_itineraries_v_version_daily_stages_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_itineraries_v_version_daily_stages_locales_parent_id_idx" ON "_itineraries_v_version_daily_stages_locales" USING btree ("_parent_id");
  CREATE INDEX "_itinerary_seasons_v_order_idx" ON "_itinerary_seasons_v" USING btree ("order");
  CREATE INDEX "_itinerary_seasons_v_parent_idx" ON "_itinerary_seasons_v" USING btree ("parent_id");
  CREATE INDEX "_itineraries_v_parent_idx" ON "_itineraries_v" USING btree ("parent_id");
  CREATE INDEX "_itineraries_v_version_version_slug_idx" ON "_itineraries_v" USING btree ("version_slug");
  CREATE INDEX "_itineraries_v_version_version_duration_category_idx" ON "_itineraries_v" USING btree ("version_duration_category");
  CREATE INDEX "_itineraries_v_version_version_travel_style_idx" ON "_itineraries_v" USING btree ("version_travel_style");
  CREATE INDEX "_itineraries_v_version_version_updated_at_idx" ON "_itineraries_v" USING btree ("version_updated_at");
  CREATE INDEX "_itineraries_v_version_version_created_at_idx" ON "_itineraries_v" USING btree ("version_created_at");
  CREATE INDEX "_itineraries_v_version_version__status_idx" ON "_itineraries_v" USING btree ("version__status");
  CREATE INDEX "_itineraries_v_created_at_idx" ON "_itineraries_v" USING btree ("created_at");
  CREATE INDEX "_itineraries_v_updated_at_idx" ON "_itineraries_v" USING btree ("updated_at");
  CREATE INDEX "_itineraries_v_snapshot_idx" ON "_itineraries_v" USING btree ("snapshot");
  CREATE INDEX "_itineraries_v_published_locale_idx" ON "_itineraries_v" USING btree ("published_locale");
  CREATE INDEX "_itineraries_v_latest_idx" ON "_itineraries_v" USING btree ("latest");
  CREATE INDEX "_itineraries_v_autosave_idx" ON "_itineraries_v" USING btree ("autosave");
  CREATE INDEX "_itineraries_v_version_meta_version_meta_image_idx" ON "_itineraries_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_itineraries_v_locales_locale_parent_id_unique" ON "_itineraries_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_itineraries_v_locales_parent_id_idx" ON "_itineraries_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_itineraries_v_rels_order_idx" ON "_itineraries_v_rels" USING btree ("order");
  CREATE INDEX "_itineraries_v_rels_parent_idx" ON "_itineraries_v_rels" USING btree ("parent_id");
  CREATE INDEX "_itineraries_v_rels_path_idx" ON "_itineraries_v_rels" USING btree ("path");
  CREATE INDEX "_itineraries_v_rels_destinations_id_idx" ON "_itineraries_v_rels" USING btree ("destinations_id");
  CREATE INDEX "_itineraries_v_rels_businesses_id_idx" ON "_itineraries_v_rels" USING btree ("businesses_id");
  CREATE INDEX "practical_guides_key_takeaways_order_idx" ON "practical_guides_key_takeaways" USING btree ("_order");
  CREATE INDEX "practical_guides_key_takeaways_parent_id_idx" ON "practical_guides_key_takeaways" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "practical_guides_key_takeaways_locales_locale_parent_id_uniq" ON "practical_guides_key_takeaways_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "practical_guides_key_takeaways_locales_parent_id_idx" ON "practical_guides_key_takeaways_locales" USING btree ("_parent_id");
  CREATE INDEX "practical_guides_detailed_sections_order_idx" ON "practical_guides_detailed_sections" USING btree ("_order");
  CREATE INDEX "practical_guides_detailed_sections_parent_id_idx" ON "practical_guides_detailed_sections" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "practical_guides_detailed_sections_locales_locale_parent_id_" ON "practical_guides_detailed_sections_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "practical_guides_detailed_sections_locales_parent_id_idx" ON "practical_guides_detailed_sections_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "practical_guides_slug_idx" ON "practical_guides" USING btree ("slug");
  CREATE INDEX "practical_guides_topic_idx" ON "practical_guides" USING btree ("topic");
  CREATE INDEX "practical_guides_updated_at_idx" ON "practical_guides" USING btree ("updated_at");
  CREATE INDEX "practical_guides_created_at_idx" ON "practical_guides" USING btree ("created_at");
  CREATE INDEX "practical_guides__status_idx" ON "practical_guides" USING btree ("_status");
  CREATE INDEX "practical_guides_meta_meta_image_idx" ON "practical_guides_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "practical_guides_locales_locale_parent_id_unique" ON "practical_guides_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "practical_guides_locales_parent_id_idx" ON "practical_guides_locales" USING btree ("_parent_id");
  CREATE INDEX "practical_guides_rels_order_idx" ON "practical_guides_rels" USING btree ("order");
  CREATE INDEX "practical_guides_rels_parent_idx" ON "practical_guides_rels" USING btree ("parent_id");
  CREATE INDEX "practical_guides_rels_path_idx" ON "practical_guides_rels" USING btree ("path");
  CREATE INDEX "practical_guides_rels_destinations_id_idx" ON "practical_guides_rels" USING btree ("destinations_id");
  CREATE INDEX "_practical_guides_v_version_key_takeaways_order_idx" ON "_practical_guides_v_version_key_takeaways" USING btree ("_order");
  CREATE INDEX "_practical_guides_v_version_key_takeaways_parent_id_idx" ON "_practical_guides_v_version_key_takeaways" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_practical_guides_v_version_key_takeaways_locales_locale_par" ON "_practical_guides_v_version_key_takeaways_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_practical_guides_v_version_key_takeaways_locales_parent_idx" ON "_practical_guides_v_version_key_takeaways_locales" USING btree ("_parent_id");
  CREATE INDEX "_practical_guides_v_version_detailed_sections_order_idx" ON "_practical_guides_v_version_detailed_sections" USING btree ("_order");
  CREATE INDEX "_practical_guides_v_version_detailed_sections_parent_id_idx" ON "_practical_guides_v_version_detailed_sections" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_practical_guides_v_version_detailed_sections_locales_locale" ON "_practical_guides_v_version_detailed_sections_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_practical_guides_v_version_detailed_sections_locales_pa_idx" ON "_practical_guides_v_version_detailed_sections_locales" USING btree ("_parent_id");
  CREATE INDEX "_practical_guides_v_parent_idx" ON "_practical_guides_v" USING btree ("parent_id");
  CREATE INDEX "_practical_guides_v_version_version_slug_idx" ON "_practical_guides_v" USING btree ("version_slug");
  CREATE INDEX "_practical_guides_v_version_version_topic_idx" ON "_practical_guides_v" USING btree ("version_topic");
  CREATE INDEX "_practical_guides_v_version_version_updated_at_idx" ON "_practical_guides_v" USING btree ("version_updated_at");
  CREATE INDEX "_practical_guides_v_version_version_created_at_idx" ON "_practical_guides_v" USING btree ("version_created_at");
  CREATE INDEX "_practical_guides_v_version_version__status_idx" ON "_practical_guides_v" USING btree ("version__status");
  CREATE INDEX "_practical_guides_v_created_at_idx" ON "_practical_guides_v" USING btree ("created_at");
  CREATE INDEX "_practical_guides_v_updated_at_idx" ON "_practical_guides_v" USING btree ("updated_at");
  CREATE INDEX "_practical_guides_v_snapshot_idx" ON "_practical_guides_v" USING btree ("snapshot");
  CREATE INDEX "_practical_guides_v_published_locale_idx" ON "_practical_guides_v" USING btree ("published_locale");
  CREATE INDEX "_practical_guides_v_latest_idx" ON "_practical_guides_v" USING btree ("latest");
  CREATE INDEX "_practical_guides_v_version_meta_version_meta_image_idx" ON "_practical_guides_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_practical_guides_v_locales_locale_parent_id_unique" ON "_practical_guides_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_practical_guides_v_locales_parent_id_idx" ON "_practical_guides_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_practical_guides_v_rels_order_idx" ON "_practical_guides_v_rels" USING btree ("order");
  CREATE INDEX "_practical_guides_v_rels_parent_idx" ON "_practical_guides_v_rels" USING btree ("parent_id");
  CREATE INDEX "_practical_guides_v_rels_path_idx" ON "_practical_guides_v_rels" USING btree ("path");
  CREATE INDEX "_practical_guides_v_rels_destinations_id_idx" ON "_practical_guides_v_rels" USING btree ("destinations_id");
  CREATE INDEX "guide_booking_requests_requested_languages_order_idx" ON "guide_booking_requests_requested_languages" USING btree ("order");
  CREATE INDEX "guide_booking_requests_requested_languages_parent_idx" ON "guide_booking_requests_requested_languages" USING btree ("parent_id");
  CREATE UNIQUE INDEX "guide_booking_requests_reference_code_idx" ON "guide_booking_requests" USING btree ("reference_code");
  CREATE INDEX "guide_booking_requests_service_type_idx" ON "guide_booking_requests" USING btree ("service_type");
  CREATE INDEX "guide_booking_requests_target_route_or_destination_slug_idx" ON "guide_booking_requests" USING btree ("target_route_or_destination_slug");
  CREATE INDEX "guide_booking_requests_booking_status_idx" ON "guide_booking_requests" USING btree ("booking_status");
  CREATE INDEX "guide_booking_requests_updated_at_idx" ON "guide_booking_requests" USING btree ("updated_at");
  CREATE INDEX "guide_booking_requests_created_at_idx" ON "guide_booking_requests" USING btree ("created_at");
  CREATE INDEX "audit_logs_action_type_idx" ON "audit_logs" USING btree ("action_type");
  CREATE INDEX "audit_logs_target_collection_idx" ON "audit_logs" USING btree ("target_collection");
  CREATE INDEX "audit_logs_target_document_slug_idx" ON "audit_logs" USING btree ("target_document_slug");
  CREATE INDEX "audit_logs_updated_at_idx" ON "audit_logs" USING btree ("updated_at");
  CREATE INDEX "audit_logs_created_at_idx" ON "audit_logs" USING btree ("created_at");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_jobs_log_order_idx" ON "payload_jobs_log" USING btree ("_order");
  CREATE INDEX "payload_jobs_log_parent_id_idx" ON "payload_jobs_log" USING btree ("_parent_id");
  CREATE INDEX "payload_jobs_completed_at_idx" ON "payload_jobs" USING btree ("completed_at");
  CREATE INDEX "payload_jobs_total_tried_idx" ON "payload_jobs" USING btree ("total_tried");
  CREATE INDEX "payload_jobs_has_error_idx" ON "payload_jobs" USING btree ("has_error");
  CREATE INDEX "payload_jobs_task_slug_idx" ON "payload_jobs" USING btree ("task_slug");
  CREATE INDEX "payload_jobs_queue_idx" ON "payload_jobs" USING btree ("queue");
  CREATE INDEX "payload_jobs_wait_until_idx" ON "payload_jobs" USING btree ("wait_until");
  CREATE INDEX "payload_jobs_processing_idx" ON "payload_jobs" USING btree ("processing");
  CREATE INDEX "payload_jobs_updated_at_idx" ON "payload_jobs" USING btree ("updated_at");
  CREATE INDEX "payload_jobs_created_at_idx" ON "payload_jobs" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_categories_id_idx" ON "payload_locked_documents_rels" USING btree ("categories_id");
  CREATE INDEX "payload_locked_documents_rels_destinations_id_idx" ON "payload_locked_documents_rels" USING btree ("destinations_id");
  CREATE INDEX "payload_locked_documents_rels_stories_id_idx" ON "payload_locked_documents_rels" USING btree ("stories_id");
  CREATE INDEX "payload_locked_documents_rels_events_id_idx" ON "payload_locked_documents_rels" USING btree ("events_id");
  CREATE INDEX "payload_locked_documents_rels_businesses_id_idx" ON "payload_locked_documents_rels" USING btree ("businesses_id");
  CREATE INDEX "payload_locked_documents_rels_business_inquiries_id_idx" ON "payload_locked_documents_rels" USING btree ("business_inquiries_id");
  CREATE INDEX "payload_locked_documents_rels_itineraries_id_idx" ON "payload_locked_documents_rels" USING btree ("itineraries_id");
  CREATE INDEX "payload_locked_documents_rels_practical_guides_id_idx" ON "payload_locked_documents_rels" USING btree ("practical_guides_id");
  CREATE INDEX "payload_locked_documents_rels_guide_booking_requests_id_idx" ON "payload_locked_documents_rels" USING btree ("guide_booking_requests_id");
  CREATE INDEX "payload_locked_documents_rels_audit_logs_id_idx" ON "payload_locked_documents_rels" USING btree ("audit_logs_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "media_locales" CASCADE;
  DROP TABLE "categories" CASCADE;
  DROP TABLE "categories_locales" CASCADE;
  DROP TABLE "destinations_gallery" CASCADE;
  DROP TABLE "destinations_gallery_locales" CASCADE;
  DROP TABLE "destinations_highlights" CASCADE;
  DROP TABLE "destinations_highlights_locales" CASCADE;
  DROP TABLE "destinations_activities" CASCADE;
  DROP TABLE "destinations_activities_locales" CASCADE;
  DROP TABLE "destinations_practical_tips" CASCADE;
  DROP TABLE "destinations_practical_tips_locales" CASCADE;
  DROP TABLE "destinations" CASCADE;
  DROP TABLE "destinations_locales" CASCADE;
  DROP TABLE "_destinations_v_version_gallery" CASCADE;
  DROP TABLE "_destinations_v_version_gallery_locales" CASCADE;
  DROP TABLE "_destinations_v_version_highlights" CASCADE;
  DROP TABLE "_destinations_v_version_highlights_locales" CASCADE;
  DROP TABLE "_destinations_v_version_activities" CASCADE;
  DROP TABLE "_destinations_v_version_activities_locales" CASCADE;
  DROP TABLE "_destinations_v_version_practical_tips" CASCADE;
  DROP TABLE "_destinations_v_version_practical_tips_locales" CASCADE;
  DROP TABLE "_destinations_v" CASCADE;
  DROP TABLE "_destinations_v_locales" CASCADE;
  DROP TABLE "stories_body_paragraphs" CASCADE;
  DROP TABLE "stories_body_paragraphs_locales" CASCADE;
  DROP TABLE "stories" CASCADE;
  DROP TABLE "stories_locales" CASCADE;
  DROP TABLE "stories_rels" CASCADE;
  DROP TABLE "_stories_v_version_body_paragraphs" CASCADE;
  DROP TABLE "_stories_v_version_body_paragraphs_locales" CASCADE;
  DROP TABLE "_stories_v" CASCADE;
  DROP TABLE "_stories_v_locales" CASCADE;
  DROP TABLE "_stories_v_rels" CASCADE;
  DROP TABLE "events" CASCADE;
  DROP TABLE "events_locales" CASCADE;
  DROP TABLE "_events_v" CASCADE;
  DROP TABLE "_events_v_locales" CASCADE;
  DROP TABLE "businesses_languages_spoken" CASCADE;
  DROP TABLE "businesses_services_offered" CASCADE;
  DROP TABLE "businesses_services_offered_locales" CASCADE;
  DROP TABLE "businesses_gallery" CASCADE;
  DROP TABLE "businesses_gallery_locales" CASCADE;
  DROP TABLE "businesses" CASCADE;
  DROP TABLE "businesses_locales" CASCADE;
  DROP TABLE "businesses_rels" CASCADE;
  DROP TABLE "_businesses_v_version_languages_spoken" CASCADE;
  DROP TABLE "_businesses_v_version_services_offered" CASCADE;
  DROP TABLE "_businesses_v_version_services_offered_locales" CASCADE;
  DROP TABLE "_businesses_v_version_gallery" CASCADE;
  DROP TABLE "_businesses_v_version_gallery_locales" CASCADE;
  DROP TABLE "_businesses_v" CASCADE;
  DROP TABLE "_businesses_v_locales" CASCADE;
  DROP TABLE "_businesses_v_rels" CASCADE;
  DROP TABLE "business_inquiries" CASCADE;
  DROP TABLE "itinerary_trail_corridors" CASCADE;
  DROP TABLE "itineraries_daily_stages_activities" CASCADE;
  DROP TABLE "itineraries_daily_stages_activities_locales" CASCADE;
  DROP TABLE "itineraries_daily_stages" CASCADE;
  DROP TABLE "itineraries_daily_stages_locales" CASCADE;
  DROP TABLE "itinerary_seasons" CASCADE;
  DROP TABLE "itineraries" CASCADE;
  DROP TABLE "itineraries_locales" CASCADE;
  DROP TABLE "itineraries_rels" CASCADE;
  DROP TABLE "_itinerary_trail_corridors_v" CASCADE;
  DROP TABLE "_itineraries_v_version_daily_stages_activities" CASCADE;
  DROP TABLE "_itineraries_v_version_daily_stages_activities_locales" CASCADE;
  DROP TABLE "_itineraries_v_version_daily_stages" CASCADE;
  DROP TABLE "_itineraries_v_version_daily_stages_locales" CASCADE;
  DROP TABLE "_itinerary_seasons_v" CASCADE;
  DROP TABLE "_itineraries_v" CASCADE;
  DROP TABLE "_itineraries_v_locales" CASCADE;
  DROP TABLE "_itineraries_v_rels" CASCADE;
  DROP TABLE "practical_guides_key_takeaways" CASCADE;
  DROP TABLE "practical_guides_key_takeaways_locales" CASCADE;
  DROP TABLE "practical_guides_detailed_sections" CASCADE;
  DROP TABLE "practical_guides_detailed_sections_locales" CASCADE;
  DROP TABLE "practical_guides" CASCADE;
  DROP TABLE "practical_guides_locales" CASCADE;
  DROP TABLE "practical_guides_rels" CASCADE;
  DROP TABLE "_practical_guides_v_version_key_takeaways" CASCADE;
  DROP TABLE "_practical_guides_v_version_key_takeaways_locales" CASCADE;
  DROP TABLE "_practical_guides_v_version_detailed_sections" CASCADE;
  DROP TABLE "_practical_guides_v_version_detailed_sections_locales" CASCADE;
  DROP TABLE "_practical_guides_v" CASCADE;
  DROP TABLE "_practical_guides_v_locales" CASCADE;
  DROP TABLE "_practical_guides_v_rels" CASCADE;
  DROP TABLE "guide_booking_requests_requested_languages" CASCADE;
  DROP TABLE "guide_booking_requests" CASCADE;
  DROP TABLE "audit_logs" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_jobs_log" CASCADE;
  DROP TABLE "payload_jobs" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TYPE "public"."_locales";
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_categories_group";
  DROP TYPE "public"."enum_destinations_category";
  DROP TYPE "public"."enum_destinations_editorial_workflow_status";
  DROP TYPE "public"."enum_destinations_status";
  DROP TYPE "public"."enum__destinations_v_version_category";
  DROP TYPE "public"."enum__destinations_v_version_editorial_workflow_status";
  DROP TYPE "public"."enum__destinations_v_version_status";
  DROP TYPE "public"."enum__destinations_v_published_locale";
  DROP TYPE "public"."enum_stories_theme";
  DROP TYPE "public"."enum_stories_status";
  DROP TYPE "public"."enum__stories_v_version_theme";
  DROP TYPE "public"."enum__stories_v_version_status";
  DROP TYPE "public"."enum__stories_v_published_locale";
  DROP TYPE "public"."enum_events_event_type";
  DROP TYPE "public"."enum_events_status";
  DROP TYPE "public"."enum__events_v_version_event_type";
  DROP TYPE "public"."enum__events_v_version_status";
  DROP TYPE "public"."enum__events_v_published_locale";
  DROP TYPE "public"."enum_businesses_languages_spoken";
  DROP TYPE "public"."enum_businesses_business_type";
  DROP TYPE "public"."enum_businesses_price_band";
  DROP TYPE "public"."enum_businesses_record_type";
  DROP TYPE "public"."enum_businesses_verification_status";
  DROP TYPE "public"."enum_businesses_status";
  DROP TYPE "public"."enum__businesses_v_version_languages_spoken";
  DROP TYPE "public"."enum__businesses_v_version_business_type";
  DROP TYPE "public"."enum__businesses_v_version_price_band";
  DROP TYPE "public"."enum__businesses_v_version_record_type";
  DROP TYPE "public"."enum__businesses_v_version_verification_status";
  DROP TYPE "public"."enum__businesses_v_version_status";
  DROP TYPE "public"."enum__businesses_v_published_locale";
  DROP TYPE "public"."enum_business_inquiries_business_record_type";
  DROP TYPE "public"."enum_business_inquiries_preferred_channel";
  DROP TYPE "public"."enum_business_inquiries_preferred_locale";
  DROP TYPE "public"."enum_business_inquiries_status";
  DROP TYPE "public"."enum_itineraries_daily_stages_distance_provenance";
  DROP TYPE "public"."enum_itinerary_season";
  DROP TYPE "public"."enum_itineraries_duration_category";
  DROP TYPE "public"."enum_itineraries_travel_style";
  DROP TYPE "public"."enum_itineraries_primary_transport_mode";
  DROP TYPE "public"."enum_itineraries_editorial_workflow_status";
  DROP TYPE "public"."enum_itineraries_status";
  DROP TYPE "public"."enum__itineraries_v_version_daily_stages_distance_provenance";
  DROP TYPE "public"."enum_itinerary_season_v";
  DROP TYPE "public"."enum__itineraries_v_version_duration_category";
  DROP TYPE "public"."enum__itineraries_v_version_travel_style";
  DROP TYPE "public"."enum__itineraries_v_version_primary_transport_mode";
  DROP TYPE "public"."enum__itineraries_v_version_editorial_workflow_status";
  DROP TYPE "public"."enum__itineraries_v_version_status";
  DROP TYPE "public"."enum__itineraries_v_published_locale";
  DROP TYPE "public"."enum_practical_guides_topic";
  DROP TYPE "public"."enum_practical_guides_editorial_workflow_status";
  DROP TYPE "public"."enum_practical_guides_status";
  DROP TYPE "public"."enum__practical_guides_v_version_topic";
  DROP TYPE "public"."enum__practical_guides_v_version_editorial_workflow_status";
  DROP TYPE "public"."enum__practical_guides_v_version_status";
  DROP TYPE "public"."enum__practical_guides_v_published_locale";
  DROP TYPE "public"."enum_guide_booking_requests_requested_languages";
  DROP TYPE "public"."enum_guide_booking_requests_service_type";
  DROP TYPE "public"."enum_guide_booking_requests_preferred_locale";
  DROP TYPE "public"."enum_guide_booking_requests_booking_status";
  DROP TYPE "public"."enum_audit_logs_action_type";
  DROP TYPE "public"."enum_audit_logs_target_collection";
  DROP TYPE "public"."enum_audit_logs_actor_role";
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  DROP TYPE "public"."enum_payload_jobs_log_state";
  DROP TYPE "public"."enum_payload_jobs_task_slug";`)
}
