export type SiteRole = 'admin' | 'editor' | 'author';
export type ContentStatus = 'draft' | 'published' | 'scheduled' | 'archived';

export type FieldType = 'text' | 'textarea' | 'richtext' | 'number' | 'select' | 'image' | 'date' | 'checkbox' | 'url' | 'email';

export interface FieldDefinition {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  placeholder?: string;
  helpText?: string;
  defaultValue?: string | number | boolean;
}

export interface Site {
  id: string;
  name: string;
  domain: string | null;
  tagline: string | null;
  description: string | null;
  logo_url: string | null;
  favicon_url: string | null;
  active_theme: ThemeConfig;
  homepage_sections: HomepageSection[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ThemeConfig {
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  backgroundColor?: string;
  textColor?: string;
  headingFont?: string;
  bodyFont?: string;
  headerStyle?: 'centered' | 'split' | 'minimal';
  footerText?: string;
  rounded?: 'none' | 'small' | 'medium' | 'large' | 'full';
  spacing?: 'compact' | 'comfortable' | 'spacious';
  customCss?: string;
}

export interface HomepageSection {
  id: string;
  type: 'hero' | 'featured' | 'services-grid' | 'testimonials' | 'contact' | 'custom' | 'blog-list';
  title?: string;
  config?: Record<string, unknown>;
  enabled: boolean;
  order: number;
}

export interface SiteMember {
  id: string;
  site_id: string;
  user_id: string;
  role: SiteRole;
  joined_at: string;
  created_at: string;
}

export interface ContentType {
  id: string;
  site_id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string;
  field_definitions: FieldDefinition[];
  is_system: boolean;
  created_at: string;
  updated_at: string;
}

export interface ContentItem {
  id: string;
  site_id: string;
  content_type_id: string;
  title: string;
  slug: string;
  body: Record<string, unknown>;
  field_values: Record<string, unknown>;
  excerpt: string | null;
  status: ContentStatus;
  featured_image_url: string | null;
  author_id: string;
  seo_title: string | null;
  seo_description: string | null;
  seo_keywords: string | null;
  og_image_url: string | null;
  published_at: string | null;
  scheduled_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ContentRevision {
  id: string;
  content_item_id: string;
  site_id: string;
  title: string;
  body: Record<string, unknown>;
  field_values: Record<string, unknown>;
  author_id: string;
  revision_note: string | null;
  created_at: string;
}

export interface MediaFile {
  id: string;
  site_id: string;
  folder_id: string | null;
  filename: string;
  storage_path: string;
  mime_type: string;
  file_size: number;
  width: number | null;
  height: number | null;
  alt_text: string | null;
  caption: string | null;
  uploaded_by: string;
  created_at: string;
}

export interface MediaFolder {
  id: string;
  site_id: string;
  name: string;
  parent_id: string | null;
  created_at: string;
}

export interface MenuItem {
  id: string;
  site_id: string;
  label: string;
  url: string | null;
  content_item_id: string | null;
  content_type_id: string | null;
  parent_id: string | null;
  sort_order: number;
  is_external: boolean;
  target: string;
  created_at: string;
  updated_at: string;
}

export interface PluginDefinition {
  id: string;
  site_id: string;
  name: string;
  description: string | null;
  version: string;
  author: string | null;
  definition: PluginDefinitionData;
  is_system: boolean;
  created_at: string;
  updated_at: string;
}

export interface PluginDefinitionData {
  contentTypes?: Array<{
    name: string;
    slug: string;
    icon: string;
    fields: FieldDefinition[];
  }>;
  adminPages?: Array<{
    name: string;
    slug: string;
    icon: string;
    layout: 'form' | 'table' | 'cards' | 'html';
    fields?: FieldDefinition[];
    htmlContent?: string;
  }>;
  editorPanels?: Array<{
    name: string;
    contentTypes: string[];
    fields: FieldDefinition[];
  }>;
  automations?: Array<{
    name: string;
    trigger: { type: string; contentType?: string };
    action: { type: string; contentType?: string; fields?: Record<string, unknown> };
  }>;
}

export interface Plugin {
  id: string;
  site_id: string;
  definition_id: string;
  name: string;
  is_enabled: boolean;
  config: Record<string, unknown>;
  installed_at: string;
}

export interface SiteSetting {
  id: string;
  site_id: string;
  key: string;
  value: unknown;
  updated_at: string;
}
