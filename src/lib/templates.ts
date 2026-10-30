import type { ThemeConfig } from '@/types/database';

export interface Template {
  id: string;
  name: string;
  description: string;
  theme: ThemeConfig;
}

export const TEMPLATES: Template[] = [
  {
    id: 'modern',
    name: 'Modern',
    description: 'Clean, professional blue with crisp geometry',
    theme: {
      primaryColor: '#2563eb',
      secondaryColor: '#dbeafe',
      accentColor: '#f59e0b',
      backgroundColor: '#ffffff',
      textColor: '#0f172a',
      headingFont: 'Inter, system-ui, sans-serif',
      bodyFont: 'Inter, system-ui, sans-serif',
      headerStyle: 'split',
      footerText: '',
      rounded: 'medium',
      spacing: 'comfortable',
    },
  },
  {
    id: 'editorial',
    name: 'Editorial',
    description: 'Serif headings and warm neutrals for content-focused sites',
    theme: {
      primaryColor: '#92400e',
      secondaryColor: '#fef3c7',
      accentColor: '#059669',
      backgroundColor: '#fffbeb',
      textColor: '#292524',
      headingFont: 'Georgia, "Times New Roman", serif',
      bodyFont: 'Georgia, "Times New Roman", serif',
      headerStyle: 'centered',
      footerText: '',
      rounded: 'none',
      spacing: 'comfortable',
    },
  },
  {
    id: 'bold',
    name: 'Bold',
    description: 'Dark background with vivid accent for a striking look',
    theme: {
      primaryColor: '#e11d48',
      secondaryColor: '#1e293b',
      accentColor: '#22d3ee',
      backgroundColor: '#0f172a',
      textColor: '#f1f5f9',
      headingFont: 'Inter, system-ui, sans-serif',
      bodyFont: 'Inter, system-ui, sans-serif',
      headerStyle: 'split',
      footerText: '',
      rounded: 'large',
      spacing: 'spacious',
    },
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Lots of whitespace, muted tones, understated elegance',
    theme: {
      primaryColor: '#334155',
      secondaryColor: '#f1f5f9',
      accentColor: '#64748b',
      backgroundColor: '#fafafa',
      textColor: '#1e293b',
      headingFont: 'Inter, system-ui, sans-serif',
      bodyFont: 'Inter, system-ui, sans-serif',
      headerStyle: 'minimal',
      footerText: '',
      rounded: 'small',
      spacing: 'spacious',
    },
  },
  {
    id: 'warm',
    name: 'Warm',
    description: 'Earthy greens and natural tones for an organic feel',
    theme: {
      primaryColor: '#16a34a',
      secondaryColor: '#dcfce7',
      accentColor: '#d97706',
      backgroundColor: '#fffdf7',
      textColor: '#3f3f3f',
      headingFont: 'Inter, system-ui, sans-serif',
      bodyFont: 'Inter, system-ui, sans-serif',
      headerStyle: 'split',
      footerText: '',
      rounded: 'large',
      spacing: 'comfortable',
    },
  },
];

export const FONT_OPTIONS = [
  { label: 'Inter (Sans)', value: 'Inter, system-ui, sans-serif' },
  { label: 'Georgia (Serif)', value: 'Georgia, "Times New Roman", serif' },
  { label: 'Courier (Mono)', value: '"Courier New", monospace' },
  { label: 'Arial', value: 'Arial, Helvetica, sans-serif' },
  { label: 'Helvetica', value: 'Helvetica, Arial, sans-serif' },
  { label: 'Tahoma', value: 'Tahoma, Geneva, sans-serif' },
  { label: 'Trebuchet MS', value: '"Trebuchet MS", Helvetica, sans-serif' },
  { label: 'Verdana', value: 'Verdana, Geneva, sans-serif' },
];

export const HEADER_STYLE_OPTIONS = [
  { label: 'Split (logo left, nav right)', value: 'split' },
  { label: 'Centered (logo above nav)', value: 'centered' },
  { label: 'Minimal (text only)', value: 'minimal' },
];

export const ROUNDED_OPTIONS = [
  { label: 'None', value: 'none' },
  { label: 'Small', value: 'small' },
  { label: 'Medium', value: 'medium' },
  { label: 'Large', value: 'large' },
  { label: 'Full', value: 'full' },
];

export const SPACING_OPTIONS = [
  { label: 'Compact', value: 'compact' },
  { label: 'Comfortable', value: 'comfortable' },
  { label: 'Spacious', value: 'spacious' },
];

export function getTemplateById(id: string): Template | undefined {
  return TEMPLATES.find((t) => t.id === id);
}
