# Direct Work Instruction: Creating a Template for the CMS

## Purpose

This instruction walks you through creating a new reusable template for your CMS website builder. A template is a pre-built visual style that users can apply to their site with one click. It defines colors, fonts, layout, spacing, and optional custom CSS.

---

## Prerequisites

- Access to the project source code
- The following file open: `src/lib/templates.ts`
- No database changes required — templates are defined in code and saved to each site's `active_theme` field

---

## Understanding How Templates Work

Each template is a JavaScript object inside the `TEMPLATES` array in `src/lib/templates.ts`. When a user clicks a template in the Settings page, its theme values are loaded into the editor and saved to the site. The public website reads those saved values and applies them as CSS variables.

A template has four parts:

| Part | Type | Description |
|---|---|---|
| `id` | string | Unique identifier, lowercase, no spaces (e.g. `"ocean"`) |
| `name` | string | Display name shown in the template gallery (e.g. `"Ocean"`) |
| `description` | string | Short description shown under the name |
| `theme` | object | The actual theme settings (detailed below) |

---

## Step-by-Step: Add a New Template

### Step 1 — Open the template file

Open `src/lib/templates.ts` in the code editor.

### Step 2 — Find the TEMPLATES array

Locate the `TEMPLATES` array near the top of the file. It starts around line 10 and looks like this:

```typescript
export const TEMPLATES: Template[] = [
  {
    id: 'modern',
    name: 'Modern',
    description: 'Clean, professional blue with crisp geometry',
    theme: { ... },
  },
  // ... more templates ...
];
```

### Step 3 — Add your new template

Add a new object inside the array, after the last existing template and before the closing `];`. Add a comma after the previous entry.

### Step 4 — Fill in the template fields

Use this structure. Every field in `theme` is optional — if you omit one, the system uses a built-in default.

```typescript
{
  id: 'your-template-id',        // lowercase, no spaces, unique
  name: 'Your Template Name',     // shown in the gallery
  description: 'Short description shown under the name',
  theme: {
    primaryColor: '#2563eb',      // Main brand color (buttons, links, hero background)
    secondaryColor: '#dbeafe',    // Light surface tint for cards and sections
    accentColor: '#f59e0b',       // Accent color for highlights and small buttons
    backgroundColor: '#ffffff',   // Page background color
    textColor: '#0f172a',         // Main body text color
    headingFont: 'Inter, system-ui, sans-serif',   // Font for headings
    bodyFont: 'Inter, system-ui, sans-serif',      // Font for body text
    headerStyle: 'split',        // 'split', 'centered', or 'minimal'
    footerText: '',               // Custom footer text (empty = auto-generated copyright)
    rounded: 'medium',           // 'none', 'small', 'medium', 'large', or 'full'
    spacing: 'comfortable',      // 'compact', 'comfortable', or 'spacious'
    customCss: '',                // Optional: raw CSS applied to the public site
  },
},
```

### Step 5 — Choose your values

#### Colors

Use hex color codes. Pick colors that work well together:

- **primaryColor**: The dominant color. Used for the hero section background, buttons, active nav links, and the logo icon.
- **secondaryColor**: A light tint used for section backgrounds and card surfaces. Keep this light and subtle.
- **accentColor**: A contrasting color for small highlights like the "Button" in the preview.
- **backgroundColor**: The overall page background. Usually white or a very light neutral.
- **textColor**: The main text color. Dark on light backgrounds, light on dark backgrounds.

#### Fonts

Choose from the available font options, or use any web-safe font stack:

| Font Name | Value to Use |
|---|---|
| Inter (Sans) | `Inter, system-ui, sans-serif` |
| Georgia (Serif) | `Georgia, "Times New Roman", serif` |
| Courier (Mono) | `"Courier New", monospace` |
| Arial | `Arial, Helvetica, sans-serif` |
| Helvetica | `Helvetica, Arial, sans-serif` |
| Tahoma | `Tahoma, Geneva, sans-serif` |
| Trebuchet MS | `"Trebuchet MS", Helvetica, sans-serif` |
| Verdana | `Verdana, Geneva, sans-serif` |

You can use different fonts for headings and body, or the same for both.

#### Header Style

| Value | Layout |
|---|---|
| `split` | Logo on the left, navigation on the right |
| `centered` | Logo centered on top, navigation below it |
| `minimal` | Text-only, understated layout |

#### Border Radius

Controls how rounded corners are across the site:

| Value | Appearance |
|---|---|
| `none` | Sharp corners (0px) |
| `small` | Slightly rounded (4px) |
| `medium` | Moderately rounded (8px) |
| `large` | Very rounded (16px) |
| `full` | Fully rounded (pill-shaped, 9999px) |

#### Spacing

Controls the padding scale used across the site:

| Value | Spacing |
|---|---|
| `compact` | Tight spacing (0.5rem) |
| `comfortable` | Normal spacing (1rem) |
| `spacious` | Generous spacing (2rem) |

#### Custom CSS (optional)

You can include raw CSS that gets injected into the public site. This lets you add effects that the basic settings cannot cover. Use the CSS variables to reference the theme colors:

```css
header {
  backdrop-filter: blur(10px);
  background-color: rgba(255, 255, 255, 0.85) !important;
}

h1 {
  letter-spacing: -0.03em;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
```

Available CSS variables on the public site:

| Variable | What It Holds |
|---|---|
| `var(--pub-primary)` | The primary color |
| `var(--pub-primary-dark)` | A darker shade of primary |
| `var(--pub-bg)` | The background color |
| `var(--pub-text)` | The text color |
| `var(--pub-text-muted)` | A lighter shade of text color |
| `var(--pub-accent)` | The accent color |
| `var(--pub-border)` | A border color derived from text |
| `var(--pub-surface)` | The surface/card background |
| `var(--pub-radius)` | The border radius value |
| `var(--pub-spacing)` | The spacing scale value |

---

## Complete Example

Here is a full template entry you can copy and modify:

```typescript
{
  id: 'ocean',
  name: 'Ocean',
  description: 'Deep teal with coral accents for a coastal feel',
  theme: {
    primaryColor: '#0d9488',
    secondaryColor: '#ccfbf1',
    accentColor: '#fb7185',
    backgroundColor: '#f0fdfa',
    textColor: '#134e4a',
    headingFont: 'Inter, system-ui, sans-serif',
    bodyFont: 'Inter, system-ui, sans-serif',
    headerStyle: 'centered',
    footerText: '',
    rounded: 'large',
    spacing: 'spacious',
    customCss: `header { backdrop-filter: blur(8px); }`,
  },
},
```

---

## Step 6 — Save the file

Save `src/lib/templates.ts`. The new template will automatically appear in the Settings page under the Templates section.

---

## Step 7 — Verify

Open the Settings page in the admin panel. Scroll to the Templates section. You should see your new template as a preview card. Click it to apply it, then click "View site" to see it on the live public site.

---

## Design Guidelines

When creating templates, keep these principles in mind:

1. **Contrast first**: Ensure text is readable on the background. If the background is dark, use a light text color. If light, use dark.
2. **Limit your palette**: Use one primary, one secondary, and one accent. More colors create visual noise.
3. **Match personality to purpose**: Serif fonts and warm tones suit content-heavy sites. Sans-serif and bold colors suit modern product sites.
4. **Test dark themes carefully**: If you use a dark background, the secondary color should still be light enough to serve as a card surface, and the text color must stay readable.
5. **Keep descriptions short**: The gallery shows the description in a single line. Aim for 4-6 words.

---

## How to Customize Without Creating a Template

If you only want to style one site (not create a reusable template):

1. Go to the Settings page in the admin panel
2. Scroll to the Templates section and click a template closest to your desired look
3. Scroll down to the Custom Styling section
4. Adjust colors, fonts, layout, and spacing using the visual controls
5. Add any custom CSS in the text area at the bottom
6. Click "Save changes"

This saves the style to that site only. It does not create a reusable template.

---

## File Reference

| File | Purpose |
|---|---|
| `src/lib/templates.ts` | Define all reusable templates here |
| `src/types/database.ts` | The `ThemeConfig` interface (what fields a theme can have) |
| `src/components/ui/TemplatePreview.tsx` | The visual preview component shown in the gallery |
| `src/pages/SettingsPage.tsx` | The Settings page where templates and custom styling are managed |
| `src/components/public/PublicSiteLayout.tsx` | The public site layout that applies the saved theme |
