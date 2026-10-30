/*
# CMS Core Schema — Multi-Site Foundation

1. New Tables
- `sites` — one row per managed brand/sub-site
- `site_members` — links users to sites with role (admin/editor/author)
- `content_types` — user-defined content types per site with JSONB field definitions
- `content_items` — content entries with status, SEO, author
- `content_revisions` — revision history snapshots
- `media_files` — uploaded files per site
- `media_folders` — folder tree per site
- `menu_items` — navigation menu entries per site
- `plugin_definitions` — no-code plugin definitions as JSONB
- `plugins` — installed/enabled plugins per site
- `plugin_automation_logs` — automation execution logs
- `site_settings` — key/value settings per site

2. Security
- RLS on every table
- site_members is the gateway for all access
- Role hierarchy: admin > editor > author
- Sensitive role column locked via column-level grants + SECURITY DEFINER functions
- Public views for the public-facing website (security_invoker)

3. Notes
- user_id defaults to auth.uid()
- All tables scoped by site_id
*/

-- ===== SITES =====
CREATE TABLE IF NOT EXISTS sites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  domain text,
  tagline text,
  description text,
  logo_url text,
  favicon_url text,
  active_theme jsonb NOT NULL DEFAULT '{}'::jsonb,
  homepage_sections jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE sites ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON sites TO authenticated;

-- ===== SITE MEMBERS =====
CREATE TABLE IF NOT EXISTS site_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'author' CHECK (role IN ('admin','editor','author')),
  invited_at timestamptz,
  joined_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(site_id, user_id)
);

ALTER TABLE site_members ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON site_members TO authenticated;
REVOKE INSERT, UPDATE, DELETE ON site_members FROM authenticated;
GRANT INSERT (site_id, user_id, invited_at) ON site_members TO authenticated;
GRANT UPDATE (invited_at) ON site_members TO authenticated;
GRANT DELETE ON site_members TO authenticated;

-- ===== CONTENT TYPES =====
CREATE TABLE IF NOT EXISTS content_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  name text NOT NULL,
  slug text NOT NULL,
  description text,
  icon text DEFAULT 'FileText',
  field_definitions jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_system boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(site_id, slug)
);

ALTER TABLE content_types ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON content_types TO authenticated;

-- ===== CONTENT ITEMS =====
CREATE TABLE IF NOT EXISTS content_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  content_type_id uuid NOT NULL REFERENCES content_types(id) ON DELETE CASCADE,
  title text NOT NULL,
  slug text NOT NULL,
  body jsonb NOT NULL DEFAULT '{}'::jsonb,
  field_values jsonb NOT NULL DEFAULT '{}'::jsonb,
  excerpt text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','scheduled','archived')),
  featured_image_url text,
  author_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE SET NULL,
  seo_title text,
  seo_description text,
  seo_keywords text,
  og_image_url text,
  published_at timestamptz,
  scheduled_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(site_id, content_type_id, slug)
);

ALTER TABLE content_items ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON content_items TO authenticated;

CREATE INDEX IF NOT EXISTS idx_content_items_site_type ON content_items(site_id, content_type_id);
CREATE INDEX IF NOT EXISTS idx_content_items_status ON content_items(site_id, status);
CREATE INDEX IF NOT EXISTS idx_content_items_author ON content_items(author_id);

-- ===== CONTENT REVISIONS =====
CREATE TABLE IF NOT EXISTS content_revisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_item_id uuid NOT NULL REFERENCES content_items(id) ON DELETE CASCADE,
  site_id uuid NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  title text NOT NULL,
  body jsonb NOT NULL,
  field_values jsonb NOT NULL,
  author_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE SET NULL,
  revision_note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE content_revisions ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, DELETE ON content_revisions TO authenticated;

-- ===== MEDIA FOLDERS =====
CREATE TABLE IF NOT EXISTS media_folders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  name text NOT NULL,
  parent_id uuid REFERENCES media_folders(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE media_folders ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON media_folders TO authenticated;

-- ===== MEDIA FILES =====
CREATE TABLE IF NOT EXISTS media_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  folder_id uuid REFERENCES media_folders(id) ON DELETE SET NULL,
  filename text NOT NULL,
  storage_path text NOT NULL,
  mime_type text NOT NULL,
  file_size bigint NOT NULL,
  width integer,
  height integer,
  alt_text text,
  caption text,
  uploaded_by uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE media_files ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON media_files TO authenticated;

-- ===== MENU ITEMS =====
CREATE TABLE IF NOT EXISTS menu_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  label text NOT NULL,
  url text,
  content_item_id uuid REFERENCES content_items(id) ON DELETE SET NULL,
  content_type_id uuid REFERENCES content_types(id) ON DELETE SET NULL,
  parent_id uuid REFERENCES menu_items(id) ON DELETE CASCADE,
  sort_order integer NOT NULL DEFAULT 0,
  is_external boolean NOT NULL DEFAULT false,
  target text DEFAULT '_self',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON menu_items TO authenticated;

-- ===== PLUGIN DEFINITIONS =====
CREATE TABLE IF NOT EXISTS plugin_definitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  version text NOT NULL DEFAULT '1.0.0',
  author text,
  definition jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_system boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE plugin_definitions ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON plugin_definitions TO authenticated;

-- ===== PLUGINS (INSTALLED) =====
CREATE TABLE IF NOT EXISTS plugins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  definition_id uuid NOT NULL REFERENCES plugin_definitions(id) ON DELETE CASCADE,
  name text NOT NULL,
  is_enabled boolean NOT NULL DEFAULT true,
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  installed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(site_id, definition_id)
);

ALTER TABLE plugins ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON plugins TO authenticated;

-- ===== SITE SETTINGS =====
CREATE TABLE IF NOT EXISTS site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  key text NOT NULL,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(site_id, key)
);

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON site_settings TO authenticated;

-- ===== AUTOMATION LOGS =====
CREATE TABLE IF NOT EXISTS plugin_automation_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  plugin_id uuid REFERENCES plugins(id) ON DELETE CASCADE,
  trigger_type text NOT NULL,
  trigger_detail jsonb,
  action_type text NOT NULL,
  action_detail jsonb,
  status text NOT NULL DEFAULT 'success' CHECK (status IN ('success','failed','skipped')),
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE plugin_automation_logs ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON plugin_automation_logs TO authenticated;

-- ===== PUBLIC API KEYS =====
CREATE TABLE IF NOT EXISTS public_api_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  key_hash text NOT NULL UNIQUE,
  label text,
  is_active boolean NOT NULL DEFAULT true,
  last_used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public_api_keys ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public_api_keys TO authenticated;

-- ===== UPDATED_AT TRIGGER FUNCTION =====
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS sites_updated_at ON sites;
CREATE TRIGGER sites_updated_at BEFORE UPDATE ON sites
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS content_types_updated_at ON content_types;
CREATE TRIGGER content_types_updated_at BEFORE UPDATE ON content_types
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS content_items_updated_at ON content_items;
CREATE TRIGGER content_items_updated_at BEFORE UPDATE ON content_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS menu_items_updated_at ON menu_items;
CREATE TRIGGER menu_items_updated_at BEFORE UPDATE ON menu_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS plugin_definitions_updated_at ON plugin_definitions;
CREATE TRIGGER plugin_definitions_updated_at BEFORE UPDATE ON plugin_definitions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS site_settings_updated_at ON site_settings;
CREATE TRIGGER site_settings_updated_at BEFORE UPDATE ON site_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ===== SECURITY DEFINER FUNCTIONS =====

CREATE OR REPLACE FUNCTION set_member_role(p_site_id uuid, p_user_id uuid, p_role text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM site_members
    WHERE site_id = p_site_id AND user_id = auth.uid() AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  IF p_role NOT IN ('admin','editor','author') THEN
    RAISE EXCEPTION 'Invalid role';
  END IF;

  UPDATE site_members SET role = p_role
  WHERE site_id = p_site_id AND user_id = p_user_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION set_member_role(uuid, uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION set_member_role(uuid, uuid, text) TO authenticated;

CREATE OR REPLACE FUNCTION create_site_with_admin(
  p_name text,
  p_domain text DEFAULT NULL,
  p_tagline text DEFAULT NULL,
  p_description text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_site_id uuid;
BEGIN
  INSERT INTO sites (name, domain, tagline, description)
  VALUES (p_name, p_domain, p_tagline, p_description)
  RETURNING id INTO v_site_id;

  INSERT INTO site_members (site_id, user_id, role)
  VALUES (v_site_id, auth.uid(), 'admin');

  RETURN v_site_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION create_site_with_admin(text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION create_site_with_admin(text, text, text, text) TO authenticated;

CREATE OR REPLACE FUNCTION seed_default_content_types(p_site_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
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
        jsonb_build_object('name','description','label','Description','type','textarea','required',true),
        jsonb_build_object('name','body','label','Details','type','richtext'),
        jsonb_build_object('name','price','label','Price','type','text'),
        jsonb_build_object('name','icon','label','Icon','type','select','options',jsonb_build_array('Star','Zap','Shield','Heart','Award','TrendingUp','Users','Rocket'))
      )),
    (p_site_id, 'Team Members', 'team-members', 'People in your organization', 'Users', true,
      jsonb_build_array(
        jsonb_build_object('name','name','label','Name','type','text','required',true),
        jsonb_build_object('name','role','label','Role/Title','type','text','required',true),
        jsonb_build_object('name','bio','label','Bio','type','textarea'),
        jsonb_build_object('name','photo','label','Photo URL','type','image'),
        jsonb_build_object('name','email','label','Email','type','text'),
        jsonb_build_object('name','order','label','Display Order','type','number')
      ));
END;
$$;

REVOKE EXECUTE ON FUNCTION seed_default_content_types(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION seed_default_content_types(uuid) TO authenticated;

-- ===== PUBLIC VIEWS =====

CREATE OR REPLACE VIEW public_content AS
SELECT
  ci.id, ci.site_id, ci.content_type_id, ci.title, ci.slug, ci.body, ci.field_values,
  ci.excerpt, ci.featured_image_url, ci.seo_title, ci.seo_description, ci.seo_keywords,
  ci.og_image_url, ci.published_at, ci.created_at,
  ct.slug AS content_type_slug, ct.name AS content_type_name, ct.icon AS content_type_icon
FROM content_items ci
JOIN content_types ct ON ct.id = ci.content_type_id
WHERE ci.status = 'published' AND ci.published_at IS NOT NULL AND ci.published_at <= now();

ALTER VIEW public_content SET (security_invoker = true);
GRANT SELECT ON public_content TO anon, authenticated;

CREATE OR REPLACE VIEW public_sites AS
SELECT id, name, domain, tagline, description, logo_url, favicon_url, active_theme, homepage_sections
FROM sites WHERE is_active = true;

ALTER VIEW public_sites SET (security_invoker = true);
GRANT SELECT ON public_sites TO anon, authenticated;

CREATE OR REPLACE VIEW public_menu_items AS
SELECT id, site_id, label, url, content_item_id, content_type_id, parent_id, sort_order, is_external, target
FROM menu_items;

ALTER VIEW public_menu_items SET (security_invoker = true);
GRANT SELECT ON public_menu_items TO anon, authenticated;

CREATE OR REPLACE VIEW public_site_settings AS
SELECT site_id, key, value FROM site_settings;

ALTER VIEW public_site_settings SET (security_invoker = true);
GRANT SELECT ON public_site_settings TO anon, authenticated;
