-- Shared reference data. Preserve any existing clinic installation's codes.
INSERT INTO "ToothCondition" ("code", "name") VALUES
  ('car', 'Caries'),
  ('pre', 'Partially erupted'),
  ('une', 'Unerupted'),
  ('imv', 'Impacted visible'),
  ('ano', 'Anomaly'),
  ('dia', 'Diastema'),
  ('nvi', 'Non-vital'),
  ('fra', 'Fracture'),
  ('mis', 'Missing tooth'),
  ('imp', 'Impacted tooth'),
  ('mob', 'Mobility'),
  ('res', 'Existing restoration'),
  ('sen', 'Sensitivity'),
  ('oth', 'Other')
ON CONFLICT ("code") DO NOTHING;
