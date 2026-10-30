/*
# RLS Policies: Sites + Site Members
*/
-- SITES
DROP POLICY IF EXISTS "select_member_sites" ON sites;
CREATE POLICY "select_member_sites" ON sites FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = sites.id AND site_members.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_sites" ON sites;
CREATE POLICY "insert_sites" ON sites FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "update_member_sites" ON sites;
CREATE POLICY "update_member_sites" ON sites FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = sites.id AND site_members.user_id = auth.uid() AND site_members.role IN ('admin','editor'))
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = sites.id AND site_members.user_id = auth.uid() AND site_members.role IN ('admin','editor'))
  );

DROP POLICY IF EXISTS "delete_member_sites" ON sites;
CREATE POLICY "delete_member_sites" ON sites FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = sites.id AND site_members.user_id = auth.uid() AND site_members.role = 'admin')
  );

-- SITE MEMBERS
DROP POLICY IF EXISTS "select_own_memberships" ON site_members;
CREATE POLICY "select_own_memberships" ON site_members FOR SELECT
  TO authenticated USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM site_members sm2
      WHERE sm2.site_id = site_members.site_id
      AND sm2.user_id = auth.uid()
      AND sm2.role IN ('admin','editor')
    )
  );

DROP POLICY IF EXISTS "insert_members" ON site_members;
CREATE POLICY "insert_members" ON site_members FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (
      SELECT 1 FROM site_members sm2
      WHERE sm2.site_id = site_members.site_id
      AND sm2.user_id = auth.uid()
      AND sm2.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "update_members" ON site_members;
CREATE POLICY "update_members" ON site_members FOR UPDATE
  TO authenticated USING (
    EXISTS (
      SELECT 1 FROM site_members sm2
      WHERE sm2.site_id = site_members.site_id
      AND sm2.user_id = auth.uid()
      AND sm2.role = 'admin'
    )
  ) WITH CHECK (
    EXISTS (
      SELECT 1 FROM site_members sm2
      WHERE sm2.site_id = site_members.site_id
      AND sm2.user_id = auth.uid()
      AND sm2.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "delete_members" ON site_members;
CREATE POLICY "delete_members" ON site_members FOR DELETE
  TO authenticated USING (
    EXISTS (
      SELECT 1 FROM site_members sm2
      WHERE sm2.site_id = site_members.site_id
      AND sm2.user_id = auth.uid()
      AND sm2.role = 'admin'
    )
  );
