/*
# Allow anonymous (public) read access to published site data

## Problem
The public-facing website uses views (public_sites, public_content, public_menu_items)
that have `security_invoker = true`. This means RLS on the underlying base tables still applies.
All existing SELECT policies on those base tables are scoped to `authenticated` only —
there are no `anon` policies. When an unauthenticated visitor opens the public site,
the database blocks every read and the views return nothing.

## Changes
Add `anon` SELECT policies to the four base tables the public views read from:

1. **sites** — anon can SELECT rows where `is_active = true`
2. **content_items** — anon can SELECT rows where `status = 'published' AND published_at IS NOT NULL AND published_at <= now()`
3. **content_types** — anon can SELECT all rows (needed for the join in public_content)
4. **menu_items** — anon can SELECT all rows (menu is public-facing navigation)

## Security
- These are read-only SELECT policies for the `anon` role only.
- No write access is granted to anon.
- Existing authenticated policies remain unchanged.
- Sites only visible when active; content only when published.
*/

-- SITES: anon can read active sites
DROP POLICY IF EXISTS "anon_select_public_sites" ON sites;
CREATE POLICY "anon_select_public_sites"
ON sites FOR SELECT
TO anon
USING (is_active = true);

-- CONTENT ITEMS: anon can read published content
DROP POLICY IF EXISTS "anon_select_published_content" ON content_items;
CREATE POLICY "anon_select_published_content"
ON content_items FOR SELECT
TO anon
USING (
  status = 'published'
  AND published_at IS NOT NULL
  AND published_at <= now()
);

-- CONTENT TYPES: anon can read all content types (needed for public_content join)
DROP POLICY IF EXISTS "anon_select_content_types" ON content_types;
CREATE POLICY "anon_select_content_types"
ON content_types FOR SELECT
TO anon
USING (true);

-- MENU ITEMS: anon can read all menu items (public navigation)
DROP POLICY IF EXISTS "anon_select_menu_items" ON menu_items;
CREATE POLICY "anon_select_menu_items"
ON menu_items FOR SELECT
TO anon
USING (true);