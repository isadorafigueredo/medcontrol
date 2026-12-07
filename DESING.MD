
---
name: MedControl
colors:
  surface: '#f7f9fb'
  surface-dim: '#d8dadc'
  surface-bright: '#f7f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#eceef0'
  surface-container-high: '#e6e8ea'
  surface-container-highest: '#e0e3e5'
  on-surface: '#191c1e'
  on-surface-variant: '#3e4947'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f3'
  outline: '#6e7977'
  outline-variant: '#bdc9c6'
  surface-tint: '#006a63'
  primary: '#005c55'
  on-primary: '#ffffff'
  primary-container: '#0f766e'
  on-primary-container: '#a3faef'
  inverse-primary: '#80d5cb'
  secondary: '#0051d5'
  on-secondary: '#ffffff'
  secondary-container: '#316bf3'
  on-secondary-container: '#fefcff'
  tertiary: '#005f26'
  on-tertiary: '#ffffff'
  tertiary-container: '#007a33'
  on-tertiary-container: '#a1ffad'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#9cf2e8'
  primary-fixed-dim: '#80d5cb'
  on-primary-fixed: '#00201d'
  on-primary-fixed-variant: '#00504a'
  secondary-fixed: '#dbe1ff'
  secondary-fixed-dim: '#b4c5ff'
  on-secondary-fixed: '#00174b'
  on-secondary-fixed-variant: '#003ea8'
  tertiary-fixed: '#7ffc97'
  tertiary-fixed-dim: '#62df7d'
  on-tertiary-fixed: '#002109'
  on-tertiary-fixed-variant: '#005320'
  background: '#f7f9fb'
  on-background: '#191c1e'
  surface-variant: '#e0e3e5'
typography:
  headline-xl:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
  headline-lg:
    fontFamily: Inter
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 38px
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-sm:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  margin: 2rem
  space-xs: 0.5rem
  space-sm: 1rem
  space-md: 1.5rem
  space-lg: 2rem
  space-xl: 3rem
---

## Brand & Style

This design system delivers a clean, accessible, and senior-friendly personal medication management platform. The aesthetic bridges high utility with warmth, reducing cognitive load and anxiety around healthcare routines. 

The design style utilizes a refined **Corporate / Modern** approach with **Tactile / Skeuomorphic** clarity—prioritizing high contrast, large touch targets, explicit visual states, and unmistakable feedback mechanisms to accommodate users of all technical skill levels and visual acuities.

## Colors

The color architecture is built for absolute clarity and high contrast. 

- **Primary (`#0F766E`):** Deep teal anchoring primary actions, navigation, and key interactive components.
- **Secondary (`#2563EB`):** Royal blue deployed for supporting interactive elements, informational states, and secondary actions.
- **Neutrals:** Canvas background set to `#F8FAFC`, surfaces to `#FFFFFF`, and primary text anchored at `#0F172A` to guarantee WCAG AAA compliance.
- **Status Alerts:** 
  - Success / Taken: Green (`#16A34A`)
  - Warning / Upcoming: Yellow (`#EAB308`)
  - Error / Missed: Red (`#DC2626`)
  - Critical / Contraindicated: Dark Red (`#7F1D1D`), strictly paired with mandatory icons and explicit warning text labels to prevent color-blindness misinterpretation.

## Typography

Typography relies entirely on **Inter** for absolute legibility, clean letterforms, and predictable rendering across devices. Font sizes are scaled upwards to accommodate senior users, ensuring that body copy never drops below 16px on mobile and 18px on desktop contexts. Line heights are kept generous to prevent text crowding.

## Layout & Spacing

A **fluid grid** system governs the layout, adapting dynamically from single-column mobile views to multi-column desktop dashboards. Spacing values are intentionally generous (`space-sm` through `space-xl`) to maintain clear visual separation between interactive targets, minimizing accidental mis-taps. 

- **Breakpoints:** Mobile (< 640px), Tablet (640px - 1024px), Desktop (> 1024px).
- **Margins:** Outer canvas margins scale from 1rem on mobile to 2rem+ on desktop to center focus on core schedule cards.

## Elevation & Depth

Visual hierarchy relies on soft, diffused **ambient shadows** paired with distinct surface color layering (`#FFFFFF` cards against the `#F8FAFC` background). Elevation is used sparingly to denote interactivity and modal urgency:
- **Flat (Level 0):** Baseline layout containers and non-interactive lists.
- **Raised (Level 1):** Standard medication cards and input fields, utilizing subtle shadows (`0px 4px 12px rgba(15, 23, 42, 0.06)`).
- **Floating (Level 2):** Modals, critical alert banners, and active dropdowns, utilizing deeper, soft diffusion (`0px 12px 32px rgba(15, 23, 42, 0.12)`) to lift crucial safety decisions above the UI.

## Shapes

The design system employs a **Rounded** shape language (`12px` base radius, scaling to `16px` for large containers and `8px` for inner badges). This creates an approachable, friendly, and non-threatening tactile environment while maintaining crisp geometric boundaries for clear edge-detection.

## Components

- **Buttons:** Large touch targets (minimum height 48px on mobile, 56px preferred). Primary buttons use `#0F766E` with strong white labels; secondary buttons use clear borders or `#2563EB`. Always include clear focus rings.
- **Cards:** Medication schedule cards use white surfaces, 12px rounded corners, soft shadows, and generous internal padding. Status indicators are anchored to the top-right or left border.
- **Input Fields:** Generous height (minimum 52px), prominent labels placed above inputs, clear helper text, and high-contrast borders that thicken on focus.
- **Checkboxes & Radio Buttons:** Oversized tap targets (at least 28px indicator size) with explicit text labels. Selected states use high-contrast primary or status colors with distinct check/dot graphics.
- **Chips & Badges:** Used for dosage tags and frequency markers. Must maintain a 4:1 contrast ratio against their background container.
- **Status Banners:** Critical alerts (`#7F1D1D`) must always combine the background color, an urgent warning icon, and bold text describing the exact safety action required.