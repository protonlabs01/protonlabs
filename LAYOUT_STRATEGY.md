# Layout Strategy & Header/Footer Architecture

## Overview

We use a **consistent header/footer** across most pages for better UX and navigation consistency, with an exception for the homepage which has enhanced branding elements.

## Component Structure

### 1. Header Component (`/components/Header.tsx`)
**Purpose:** Shared navigation header for all pages (except HomePage)

**Features:**
- Sticky positioning (top-0 z-50)
- Logo with teal/indigo/amber gradient
- Integrated SearchBar
- Cart icon (for customers)
- Dashboard link
- Login/Register buttons (when not logged in)
- Responsive design (mobile/desktop views)
- Semi-transparent background with backdrop blur

**Usage:**
```tsx
import { Header } from '../components/Header';
// Used automatically via Layout component
```

---

### 2. Footer Component (`/components/Footer.tsx`)
**Purpose:** Shared footer for all pages

**Features:**
- 4-column responsive grid (1 col mobile → 2 → 4)
- Brand section with social links
- Products links
- Company links
- Contact information
- Bottom bar with copyright and policy links
- Fully responsive with teal hover effects

**Usage:**
```tsx
import { Footer } from '../components/Footer';
// Used automatically via Layout component
```

---

### 3. Layout Component (`/components/Layout.tsx`)
**Purpose:** Wrapper component that provides consistent structure

**Features:**
- Wraps content with Header and Footer
- Optional props to hide header/footer
- Applies background gradient
- Flex layout for sticky footer

**Props:**
```tsx
interface LayoutProps {
  children: ReactNode;
  showHeader?: boolean;  // default: true
  showFooter?: boolean;  // default: true
}
```

**Usage:**
```tsx
import { Layout } from '../components/Layout';

export function MyPage() {
  return (
    <Layout>
      <div>Page content here</div>
    </Layout>
  );
}
```

---

## Page-Specific Strategies

### HomePage (Custom Layout)
**Strategy:** Keep unique header with special features
- **Why:** Landing page needs enhanced branding
- **Custom Elements:**
  - Announcement bar (free shipping)
  - Multi-tier header (utility bar, main nav)
  - Custom hero section with search
  - Full footer integrated in page

**Structure:**
```tsx
<div className="min-h-screen bg-white">
  {/* Announcement Bar */}
  {/* Custom Header with multiple tiers */}
  {/* Hero Section */}
  {/* Page Content Sections */}
  {/* Footer (custom in HomePage) */}
</div>
```

---

### ProductsPage (Standard Layout)
**Strategy:** Use Layout component for consistency
- **Why:** Internal page needs standard navigation
- **Structure:**
```tsx
<Layout>
  <div className="max-w-7xl mx-auto">
    {/* Sidebar + Main Content */}
  </div>
</Layout>
```

---

### All Other Pages (Standard Layout)
**Strategy:** Wrap with Layout component

**Pages to update:**
- ProductDetailPage
- SearchResultsPage
- CartPage
- CheckoutPage
- OrdersPage
- Dashboard
- LoginPage / RegisterPage
- Admin pages

**Standard Structure:**
```tsx
export function PageName() {
  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Page content */}
      </div>
    </Layout>
  );
}
```

---

## Design System Compliance

### Header Standards
✅ **Colors:**
- Background: white/95 with backdrop-blur
- Border: border-gray-200
- Logo: teal-600 → indigo-600 → amber-500 gradient
- Links: ghost button style
- CTA: amber-400 → orange-500 gradient

✅ **Responsive:**
- Mobile: Hide nav links, show cart only
- Desktop: Full navigation visible
- Search bar responsive across all sizes

✅ **Interactions:**
- All buttons have cursor-pointer
- Hover effects on all links
- Smooth transitions (transition-all)

### Footer Standards
✅ **Colors:**
- Background: gray-900
- Text: gray-300
- Headings: white
- Brand: teal-400 → indigo-400 gradient
- Hover: teal-400
- Social icons: gray-800 → teal-600 on hover

✅ **Responsive:**
- 1 col mobile → 2 cols tablet → 4 cols desktop
- Proper spacing: gap-8 md:gap-12
- Text sizes scale appropriately

✅ **Interactions:**
- All links have hover effects
- Cursor pointer on all clickable elements
- Smooth color transitions

---

## Implementation Checklist

When converting a page to use Layout:

- [ ] Import Layout component
- [ ] Remove custom header code (unless HomePage)
- [ ] Remove custom footer code
- [ ] Wrap page content with `<Layout>`
- [ ] Remove min-h-screen from page wrapper (Layout handles it)
- [ ] Keep page-specific max-w-7xl container
- [ ] Test responsive behavior
- [ ] Verify navigation works
- [ ] Check footer appears correctly

---

## Special Cases

### Pages WITHOUT Header/Footer
Some pages might not need header/footer:
- Modals/Popups
- Print pages
- Embedded views
- Standalone forms

**Usage:**
```tsx
<Layout showHeader={false} showFooter={false}>
  <div>Standalone content</div>
</Layout>
```

### Pages with CUSTOM Header
Currently only HomePage:
- Don't use Layout component
- Implement custom header/footer directly
- Maintain design system standards manually

---

## Benefits of This Approach

1. **Consistency:** All pages have same navigation
2. **Maintainability:** Update header/footer once, applies everywhere
3. **Performance:** Shared components = better code splitting
4. **UX:** Users know where navigation is on every page
5. **Flexibility:** Can still customize via props or exclude pages

---

## Migration Status

### ✅ Completed
- Header component created
- Footer component created
- Layout component created
- ProductsPage using Layout

### 🔄 To Update
- ProductDetailPage
- SearchResultsPage
- CartPage
- CheckoutPage
- OrderConfirmationPage
- OrdersPage
- OrderDetailPage
- FavoritesPage
- Dashboard (Customer)
- LoginPage
- RegisterPage
- All Admin pages (13 pages)

---

## Examples

### Before (Old Pattern)
```tsx
export function OldPage() {
  return (
    <div className="min-h-screen">
      <header>{/* Custom header */}</header>
      <main>{/* Content */}</main>
      {/* No footer */}
    </div>
  );
}
```

### After (New Pattern)
```tsx
import { Layout } from '../components/Layout';

export function NewPage() {
  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Content only */}
      </div>
    </Layout>
  );
}
```

---

**Last Updated:** 2026-12-05  
**Version:** 1.0.0  
**Decision:** Keep HomePage with custom header, all other pages use Layout component
