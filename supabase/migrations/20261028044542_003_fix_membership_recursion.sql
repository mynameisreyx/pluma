/*
# Fix membership recursion and tighten site creation

1. New helper
- `is_site_member(site_id, roles)`: checks whether the signed-in user belongs to a site, optionally with one of the given roles. Runs with elevated rights so policies can use it without re-triggering row security on the same table.

2. Changes
- Replaced self-referencing policies on `site_members` and `sites` with checks through `is_site_member`. The old policies queried their own table, which causes infinite recursion.
- Removed direct INSERT on `sites`. Sites are now created only through `create_site_with_admin`, which also makes the creator an admin.
- `content_items` inserts must set `author_id` to the signed-in user.
- `seed_default_content_types` now verifies the caller is an admin or editor of the site and is safe to run twice.

3. Notes
- No existing data is changed or removed.
*/

CREATE OR REPLACE FUNCTION public.is_site_member(p_site_id uuid, p_roles text[] DEFAULT NULL)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM site_members
    WHERE site_id = p_site_id
      AND user_id = auth.uid()
      AND (p_roles IS NULL OR role = ANY (p_roles))
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_site_member(uuid, text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_site_member(uuid, text[]) TO authenticated;

-- site_members
DROP POLICY IF EXISTS "select_own_memberships" ON site_members;
CREATE POLICY "select_own_memberships" ON site_members FOR SELECT
  TO authenticated USING (user_id = auth.uid() OR is_site_member(site_id, ARRAY['admin','editor']));

DROP POLICY IF EXISTS "insert_members" ON site_members;
CREATE POLICY "insert_members" ON site_members FOR INSERT
  TO authenticated WITH CHECK (is_site_member(site_id, ARRAY['admin']));

DROP POLICY IF EXISTS "update_members" ON site_members;
CREATE POLICY "update_members" ON site_members FOR UPDATE
  TO authenticated USING (is_site_member(site_id, ARRAY['admin']))
  WITH CHECK (is_site_member(site_id, ARRAY['admin']));

DROP POLICY IF EXISTS "delete_members" ON site_members;
CREATE POLICY "delete_members" ON site_members FOR DELETE
  TO authenticated USING (is_site_member(site_id, ARRAY['admin']));

-- sites
REVOKE INSERT ON sites FROM authenticated;
DROP POLICY IF EXISTS "insert_sites" ON sites;

DROP POLICY IF EXISTS "select_member_sites" ON sites;
CREATE POLICY "select_member_sites" ON sites FOR SELECT
  TO authenticated USING (is_site_member(id));

DROP POLICY IF EXISTS "update_member_sites" ON sites;
CREATE POLICY "update_member_sites" ON sites FOR UPDATE
  TO authenticated USING (is_site_member(id, ARRAY['admin','editor']))
  WITH CHECK (is_site_member(id, ARRAY['admin','editor']));

DROP POLICY IF EXISTS "delete_member_sites" ON sites;
CREATE POLICY "delete_member_sites" ON sites FOR DELETE
  TO authenticated USING (is_site_member(id, ARRAY['admin']));

-- content_items: authors can only create entries as themselves
DROP POLICY IF EXISTS "insert_content_items" ON content_items;
CREATE POLICY "insert_content_items" ON content_items FOR INSERT
  TO authenticated WITH CHECK (author_id = auth.uid() AND is_site_member(site_id));

-- seed: membership check and idempotent
CREATE OR REPLACE FUNCTION seed_default_content_types(p_site_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF NOT is_site_member(p_site_id, ARRAY['admin','editor']) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  INSERT INTO content_types (site_id, name, slug, description, icon, is_system, field_definitions)
  VALUES
    (p_site_id, 'Pages', 'pages', 'Static pages like About, Contact, Privacy', 'FileText', true,
      jsonb_build_array(
        jsonb_build_object('name','title','label','Title','type','text','required',true),
        jsonb_build_object('name','body','label','Body','type','richtext','required',true),
        jsonb_build_object('name','excerpt','label','Excerpt','type','textarea')
      )),
    (p_site_id, 'Blog Posts', 'blog-posts', 'Articles and blog entries', 'Newspaper', true,
      jsonb_build_array(
        jsonb_build_object('name','title','label','Title','type','text','required',true),
        jsonb_build_object('name','body','label','Content','type','richtext','required',true),
        jsonb_build_object('name','excerpt','label','Excerpt','type','textarea'),
        jsonb_build_object('name','category','label','Category','type','select','options',jsonb_build_array('General','News','Updates','Guides')),
        jsonb_build_object('name','tags','label','Tags','type','text')
      )),
    (p_site_id, 'Services', 'services', 'Business services or offerings', 'Briefcase', true,
      jsonb_build_array(
        jsonb_build_object('name','title','label','Service Name','type','text','required',true),
        jsonb_build_object('name','body','label','Details','type','richtext'),
        jsonb_build_object('name','excerpt','label','Description','type','textarea','required',true),
        jsonb_build_object('name','price','label','Price','type','text')
      )),
    (p_site_id, 'Team Members', 'team-members', 'People in your organization', 'Users', true,
      jsonb_build_array(
        jsonb_build_object('name','title','label','Name','type','text','required',true),
        jsonb_build_object('name','body','label','Bio','type','richtext'),
        jsonb_build_object('name','excerpt','label','Role / Title','type','text','required',true),
        jsonb_build_object('name','email','label','Email','type','email')
      ))
  ON CONFLICT (site_id, slug) DO NOTHING;
END;
$$;
