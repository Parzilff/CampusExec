-- Tertiary admins need to read student profiles at their institution
-- to vet pending Elite Scholar requests (review terminal).
-- Restricted: admin may only SELECT students sharing their university.

CREATE POLICY "admins_select_institution_students"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
        AND p.role = 'tertiary_admin'
    )
    AND role = 'student'
    AND university = (
      SELECT p2.university FROM profiles p2
      WHERE p2.id = auth.uid()
    )
  );
