-- Run after import-legacy-content.sql to get generated entry UUIDs and source audio paths.
SELECT id AS entry_id, title,
  details->>'legacySourceId' AS legacy_source_id,
  details->'legacyMedia'->>'audio' AS original_audio_path
FROM public.entries
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND details->>'legacySourceId' LIKE 'english-nest-json:%'
  AND coalesce(details->'legacyMedia'->>'audio', '') <> ''
ORDER BY details->>'legacySourceId';
