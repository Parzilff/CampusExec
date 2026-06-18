/*
# Add tertiary_admin role to profiles

1. Schema Changes
- ALTER the `profiles.role` CHECK constraint to allow 'tertiary_admin' in addition to 'student' and 'client'.
- Done via DROP + ADD (CHECK constraints cannot be directly altered).
2. Safety
- No data loss; existing rows keep their current role value.
- No RLS policy changes.
*/

ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE profiles ADD CONSTRAINT profiles_role_check
  CHECK (role IN ('student', 'client', 'tertiary_admin'));
