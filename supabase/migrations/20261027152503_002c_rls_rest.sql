/*
# RLS Policies: Media + Menus + Plugins + Settings + API Keys + Automation Logs
*/
-- MEDIA FOLDERS
DROP POLICY IF EXISTS "select_media_folders" ON media_folders;
CREATE POLICY "select_media_folders" ON media_folders FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = media_folders.site_id AND site_members.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_media_folders" ON media_folders;
CREATE POLICY "insert_media_folders" ON media_folders FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = media_folders.site_id AND site_members.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "update_media_folders" ON media_folders;
CREATE POLICY "update_media_folders" ON media_folders FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = media_folders.site_id AND site_members.user_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = media_folders.site_id AND site_members.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_media_folders" ON media_folders;
CREATE POLICY "delete_media_folders" ON media_folders FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = media_folders.site_id AND site_members.user_id = auth.uid())
  );

-- MEDIA FILES
DROP POLICY IF EXISTS "select_media_files" ON media_files;
CREATE POLICY "select_media_files" ON media_files FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = media_files.site_id AND site_members.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_media_files" ON media_files;
CREATE POLICY "insert_media_files" ON media_files FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = media_files.site_id AND site_members.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "update_media_files" ON media_files;
CREATE POLICY "update_media_files" ON media_files FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = media_files.site_id AND site_members.user_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = media_files.site_id AND site_members.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_media_files" ON media_files;
CREATE POLICY "delete_media_files" ON media_files FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = media_files.site_id AND site_members.user_id = auth.uid())
  );

-- MENU ITEMS
DROP POLICY IF EXISTS "select_menu_items" ON menu_items;
CREATE POLICY "select_menu_items" ON menu_items FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = menu_items.site_id AND site_members.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_menu_items" ON menu_items;
CREATE POLICY "insert_menu_items" ON menu_items FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = menu_items.site_id AND site_members.user_id = auth.uid() AND site_members.role IN ('admin','editor'))
  );

DROP POLICY IF EXISTS "update_menu_items" ON menu_items;
CREATE POLICY "update_menu_items" ON menu_items FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = menu_items.site_id AND site_members.user_id = auth.uid() AND site_members.role IN ('admin','editor'))
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = menu_items.site_id AND site_members.user_id = auth.uid() AND site_members.role IN ('admin','editor'))
  );

DROP POLICY IF EXISTS "delete_menu_items" ON menu_items;
CREATE POLICY "delete_menu_items" ON menu_items FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = menu_items.site_id AND site_members.user_id = auth.uid() AND site_members.role IN ('admin','editor'))
  );

-- PLUGIN DEFINITIONS
DROP POLICY IF EXISTS "select_plugin_defns" ON plugin_definitions;
CREATE POLICY "select_plugin_defns" ON plugin_definitions FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = plugin_definitions.site_id AND site_members.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_plugin_defns" ON plugin_definitions;
CREATE POLICY "insert_plugin_defns" ON plugin_definitions FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = plugin_definitions.site_id AND site_members.user_id = auth.uid() AND site_members.role IN ('admin','editor'))
  );

DROP POLICY IF EXISTS "update_plugin_defns" ON plugin_definitions;
CREATE POLICY "update_plugin_defns" ON plugin_definitions FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = plugin_definitions.site_id AND site_members.user_id = auth.uid() AND site_members.role IN ('admin','editor'))
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = plugin_definitions.site_id AND site_members.user_id = auth.uid() AND site_members.role IN ('admin','editor'))
  );

DROP POLICY IF EXISTS "delete_plugin_defns" ON plugin_definitions;
CREATE POLICY "delete_plugin_defns" ON plugin_definitions FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = plugin_definitions.site_id AND site_members.user_id = auth.uid() AND site_members.role = 'admin')
  );

-- PLUGINS
DROP POLICY IF EXISTS "select_plugins" ON plugins;
CREATE POLICY "select_plugins" ON plugins FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = plugins.site_id AND site_members.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_plugins" ON plugins;
CREATE POLICY "insert_plugins" ON plugins FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = plugins.site_id AND site_members.user_id = auth.uid() AND site_members.role IN ('admin','editor'))
  );

DROP POLICY IF EXISTS "update_plugins" ON plugins;
CREATE POLICY "update_plugins" ON plugins FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = plugins.site_id AND site_members.user_id = auth.uid() AND site_members.role IN ('admin','editor'))
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = plugins.site_id AND site_members.user_id = auth.uid() AND site_members.role IN ('admin','editor'))
  );

DROP POLICY IF EXISTS "delete_plugins" ON plugins;
CREATE POLICY "delete_plugins" ON plugins FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = plugins.site_id AND site_members.user_id = auth.uid() AND site_members.role = 'admin')
  );

-- SITE SETTINGS
DROP POLICY IF EXISTS "select_site_settings" ON site_settings;
CREATE POLICY "select_site_settings" ON site_settings FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = site_settings.site_id AND site_members.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_site_settings" ON site_settings;
CREATE POLICY "insert_site_settings" ON site_settings FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = site_settings.site_id AND site_members.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "update_site_settings" ON site_settings;
CREATE POLICY "update_site_settings" ON site_settings FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = site_settings.site_id AND site_members.user_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = site_settings.site_id AND site_members.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_site_settings" ON site_settings;
CREATE POLICY "delete_site_settings" ON site_settings FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = site_settings.site_id AND site_members.user_id = auth.uid() AND site_members.role IN ('admin','editor'))
  );

-- AUTOMATION LOGS (SELECT only)
DROP POLICY IF EXISTS "select_automation_logs" ON plugin_automation_logs;
CREATE POLICY "select_automation_logs" ON plugin_automation_logs FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = plugin_automation_logs.site_id AND site_members.user_id = auth.uid())
  );

-- PUBLIC API KEYS (admin only)
DROP POLICY IF EXISTS "select_api_keys" ON public_api_keys;
CREATE POLICY "select_api_keys" ON public_api_keys FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = public_api_keys.site_id AND site_members.user_id = auth.uid() AND site_members.role = 'admin')
  );

DROP POLICY IF EXISTS "insert_api_keys" ON public_api_keys;
CREATE POLICY "insert_api_keys" ON public_api_keys FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = public_api_keys.site_id AND site_members.user_id = auth.uid() AND site_members.role = 'admin')
  );

DROP POLICY IF EXISTS "update_api_keys" ON public_api_keys;
CREATE POLICY "update_api_keys" ON public_api_keys FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = public_api_keys.site_id AND site_members.user_id = auth.uid() AND site_members.role = 'admin')
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = public_api_keys.site_id AND site_members.user_id = auth.uid() AND site_members.role = 'admin')
  );

DROP POLICY IF EXISTS "delete_api_keys" ON public_api_keys;
CREATE POLICY "delete_api_keys" ON public_api_keys FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM site_members WHERE site_members.site_id = public_api_keys.site_id AND site_members.user_id = auth.uid() AND site_members.role = 'admin')
  );
