BEGIN;

UPDATE platform_settings
SET settings = jsonb_set(settings, '{brandLogoUrl}', to_jsonb('/SeoulGlow_icon.svg'::text), TRUE)
WHERE setting_id = 1
  AND COALESCE(settings->>'brandLogoUrl', '') = '';

COMMIT;
