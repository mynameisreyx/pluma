/*
# RLS Policies: Content Types + Content Items + Revisions
*/
-- CONTENT TYPES
DROP POLICY IF EXISTS "select_content_types" ON content_types;
CREATE POLICY "select_content_types" ON content_types FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = content_types.site_id AND site_members.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_content_types" ON content_types;
CREATE POLICY "insert_content_types" ON content_types FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = content_types.site_id AND site_members.user_id = auth.uid() AND site_members.role IN ('admin','editor'))
  );

DROP POLICY IF EXISTS "update_content_types" ON content_types;
CREATE POLICY "update_content_types" ON content_types FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = content_types.site_id AND site_members.user_id = auth.uid() AND site_members.role IN ('admin','editor'))
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = content_types.site_id AND site_members.user_id = auth.uid() AND site_members.role IN ('admin','editor'))
  );

DROP POLICY IF EXISTS "delete_content_types" ON content_types;
CREATE POLICY "delete_content_types" ON content_types FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = content_types.site_id AND site_members.user_id = auth.uid() AND site_members.role = 'admin')
  );

-- CONTENT ITEMS
DROP POLICY IF EXISTS "select_content_items" ON content_items;
CREATE POLICY "select_content_items" ON content_items FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = content_items.site_id AND site_members.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_content_items" ON content_items;
CREATE POLICY "insert_content_items" ON content_items FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = content_items.site_id AND site_members.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "update_content_items" ON content_items;
CREATE POLICY "update_content_items" ON content_items FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = content_items.site_id AND site_members.user_id = auth.uid() AND site_members.role IN ('admin','editor'))
    OR (author_id = auth.uid()
        AND EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = content_items.site_id AND site_members.user_id = auth.uid()))
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = content_items.site_id AND site_members.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_content_items" ON content_items;
CREATE POLICY "delete_content_items" ON content_items FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = content_items.site_id AND site_members.user_id = auth.uid() AND site_members.role IN ('admin','editor'))
    OR (author_id = auth.uid()
        AND EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = content_items.site_id AND site_members.user_id = auth.uid()))
  );

-- CONTENT REVISIONS
DROP POLICY IF EXISTS "select_revisions" ON content_revisions;
CREATE POLICY "select_revisions" ON content_revisions FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = content_revisions.site_id AND site_members.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_revisions" ON content_revisions;
CREATE POLICY "insert_revisions" ON content_revisions FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = content_revisions.site_id AND site_members.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_revisions" ON content_revisions;
CREATE POLICY "delete_revisions" ON content_revisions FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = content_revisions.site_id AND site_members.user_id = auth.uid() AND site_members.role IN ('admin','editor'))
  );
