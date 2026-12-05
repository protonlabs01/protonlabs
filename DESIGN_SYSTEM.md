# ProtonLabs Design System

This document defines the visual design standards for the ProtonLabs B2B chemical e-commerce platform.

## 🎨 Color Palette

### Primary Colors
```
Teal (Primary Brand Color)
- teal-50: #F0FDFA   (backgrounds)
- teal-100: #CCFBF1  (hover states)
- teal-400: #2DD4BF  (accents)
- teal-500: #14B8A6  (interactive elements)
- teal-600: #0D9488  (main brand, buttons)
- teal-700: #0F766E  (hover states)
```

### Secondary Colors
```
Indigo (Secondary)
- indigo-50: #EEF2FF  (backgrounds)
- indigo-100: #E0E7FF  (hover states)
- indigo-500: #6366F1  (secondary actions)
- indigo-600: #4F46E5  (secondary buttons)
- indigo-700: #4338CA  (hover states)
```

### Accent Colors
```
Amber/Orange (CTAs, Highlights)
- amber-200: #FDE68A   (text gradients)
- amber-400: #FBBF24   (gradient start)
- amber-500: #F59E0B   (accents)
- orange-200: #FED7AA  (text gradients)
- orange-500: #F97316  (gradient end)
- orange-600: #EA580C  (hover states)
```

### Status Colors
```
Success: emerald-500 (#10B981), emerald-600 (#059669)
Warning: amber-500 (#F59E0B), amber-600 (#D97706)
Error: red-500 (#EF4444), red-600 (#DC2626)
Info: blue-500 (#3B82F6), blue-600 (#2563EB)
```

### Neutral Colors
```
Gray Scale (Text, Backgrounds)
- gray-50: #F9FAFB   (light backgrounds)
- gray-100: #F3F4F6  (card backgrounds)
- gray-200: #E5E7EB  (borders)
- gray-400: #9CA3AF  (placeholder text)
- gray-500: #6B7280  (secondary text)
- gray-600: #4B5563  (body text)
- gray-700: #374151  (dark text)
- gray-800: #1F2937  (headings)
- gray-900: #111827  (primary text, dark backgrounds)
```

### Special Gradients
```
Hero Background: from-teal-600 via-teal-700 to-indigo-700
CTA Buttons: from-amber-400 to-orange-500
Primary Buttons: from-teal-600 to-teal-500
Secondary Buttons: from-indigo-500 to-indigo-600
Text Highlights: from-amber-200 via-orange-200 to-white
Card Gradients: from-teal-50 via-indigo-50 to-teal-100
```

## 📐 Typography

### Font Families
```
Primary: Inter, system-ui, sans-serif
Monospace: JetBrains Mono, monospace (for SKU, HSN codes)
```

### Responsive Text Sizes

#### Headings
```
H1 (Hero):
  Mobile: text-3xl (1.875rem / 30px)
  Tablet: text-4xl md:text-5xl (2.25rem - 3rem)
  Desktop: lg:text-6xl xl:text-7xl (3.75rem - 4.5rem)

H2 (Section Titles):
  Mobile: text-2xl (1.5rem / 24px)
  Tablet: md:text-3xl (1.875rem / 30px)
  Desktop: md:text-4xl (2.25rem / 36px)

H3 (Card Titles):
  Mobile: text-base (1rem / 16px)
  Desktop: md:text-lg (1.125rem / 18px)

H4 (Subsections):
  Mobile: text-sm (0.875rem / 14px)
  Desktop: md:text-base (1rem / 16px)
```

#### Body Text
```
Large: text-lg md:text-xl (1.125rem - 1.25rem)
Base: text-base (1rem / 16px)
Small: text-sm (0.875rem / 14px)
Extra Small: text-xs (0.75rem / 12px)
```

### Font Weights
```
Regular: font-normal (400)
Medium: font-medium (500)
Semibold: font-semibold (600)
Bold: font-bold (700)
```

## 📏 Spacing & Layout

### Container Widths
```
max-w-7xl mx-auto px-4 sm:px-6 lg:px-8
```

### Section Padding
```
Mobile: py-8 md:py-12
Desktop: py-12 md:py-16
Large Sections: py-12 md:py-20
```

### Component Spacing
```
Tight: gap-2 md:gap-3
Normal: gap-4 md:gap-6
Wide: gap-6 md:gap-8
Extra Wide: gap-8 md:gap-12
```

### Responsive Breakpoints
```
sm: 640px   (small tablets)
md: 768px   (tablets)
lg: 1024px  (laptops)
xl: 1280px  (desktops)
2xl: 1536px (large desktops)
```

## 🎯 Component Patterns

### Buttons

#### Primary CTA (Orange Gradient)
```jsx
<Button 
  size="lg" 
  className="bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 shadow-xl text-white px-6 md:px-8 text-sm md:text-base"
>
  Button Text
</Button>
```

#### Primary Action (Teal)
```jsx
<Button 
  variant="primary"
  className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-700 hover:to-teal-600"
>
  Button Text
</Button>
```

#### Outline Button
```jsx
<Button 
  variant="outline" 
  className="border-2 border-teal-600 text-teal-700 hover:bg-teal-50"
>
  Button Text
</Button>
```

### Cards

#### Standard Card
```jsx
<Card className="hover:shadow-xl hover:border-teal-500 transition-all duration-300 hover:scale-[1.02] h-full">
  <CardContent className="p-4 md:p-6">
    {/* Content */}
  </CardContent>
</Card>
```

#### Feature Card (with colored top border)
```jsx
<Card 
  className="relative overflow-hidden hover:shadow-xl transition-all group border-t-4 h-full" 
  style={{ borderTopColor: '#0d9488' }}
>
  <CardContent className="p-4 md:p-6">
    {/* Icon */}
    <div className="w-12 h-12 md:w-14 md:h-14 bg-teal-100 rounded-lg md:rounded-xl flex items-center justify-center mb-3 md:mb-4 group-hover:scale-110 transition-transform">
      <Icon className="w-6 h-6 md:w-7 md:h-7 text-teal-600" />
    </div>
    {/* Title & Description */}
  </CardContent>
</Card>
```

### Badges

#### Status Badges
```jsx
// Success
<Badge variant="success" className="bg-emerald-100 text-emerald-700">In Stock</Badge>

// Warning
<Badge variant="warning" className="bg-amber-100 text-amber-700">Low Stock</Badge>

// Error
<Badge variant="error" className="bg-red-100 text-red-700">Out of Stock</Badge>

// Info/Default
<Badge className="bg-teal-100 text-teal-700">Featured</Badge>
```

#### Accent Badges
```jsx
<Badge className="bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs md:text-sm">
  Best Sellers
</Badge>
```

### Icons

#### Icon Sizes
```
Small: w-4 h-4 md:w-5 md:h-5
Medium: w-5 h-5 md:w-6 md:h-6
Large: w-6 h-6 md:w-7 md:h-7
XLarge: w-8 h-8 md:w-10 md:h-10
```

#### Icon Containers
```jsx
// Rounded square background
<div className="w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br from-teal-100 to-indigo-100 rounded-lg md:rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
  <Icon className="w-6 h-6 md:w-7 md:h-7 text-teal-600" />
</div>

// Circular background
<div className="w-10 h-10 md:w-12 md:h-12 bg-white/10 rounded-full flex items-center justify-center">
  <Icon className="w-5 h-5 md:w-6 md:h-6 text-white" />
</div>
```

## 📱 Responsive Grid Patterns

### 1-Column to 4-Column (Products, Cards)
```jsx
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
  {/* Items */}
</div>
```

### 1-Column to 3-Column (Categories, Features)
```jsx
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
  {/* Items */}
</div>
```

### 1-Column to 2-Column (Split Layouts)
```jsx
<div className="grid lg:grid-cols-2 gap-8 md:gap-12 items-center">
  {/* Left & Right */}
</div>
```

### Footer Grid
```jsx
<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
  {/* Footer columns */}
</div>
```

## 🎭 Sections & Backgrounds

### Light Sections
```
bg-white (pure white)
bg-gray-50 (light gray)
bg-gradient-to-b from-gray-50 to-white
```

### Dark Sections
```
bg-gray-900 (dark background with white text)
bg-gradient-to-r from-teal-600 to-indigo-600 (colored gradient)
bg-gradient-to-br from-gray-800 to-gray-900 (dark gradient)
```

### Section Borders
```
border-y border-gray-200 (top and bottom)
border-t border-gray-200 (top only)
border-b border-gray-200 (bottom only)
```

## ✨ Effects & Transitions

### Hover Effects
```css
hover:shadow-xl           /* Cards */
hover:scale-[1.02]        /* Cards lift */
hover:scale-110           /* Icons scale */
hover:border-teal-500     /* Border color change */
hover:text-teal-600       /* Text color change */
hover:bg-teal-50          /* Background change */
```

### Transitions
```
transition-all duration-300   /* Smooth transitions */
transition-colors             /* Color transitions only */
transition-transform          /* Transform only */
```

### Shadows
```
shadow-sm    /* Subtle shadow */
shadow-md    /* Medium shadow */
shadow-lg    /* Large shadow */
shadow-xl    /* Extra large shadow */
shadow-2xl   /* Hero elements */
```

### Rounded Corners
```
rounded-lg      /* Standard (0.5rem / 8px) */
rounded-xl      /* Large (0.75rem / 12px) */
rounded-2xl     /* Extra large (1rem / 16px) */
rounded-full    /* Circular */
```

## 🎨 Design Principles

### 1. B2B Professional Aesthetic
- Clean, data-focused layouts
- Professional color palette (teal + indigo + amber)
- Clear information hierarchy
- Trust signals prominently displayed

### 2. Scientific Branding
- Use laboratory-themed illustrations (molecules, beakers)
- Monospace fonts for technical data (SKU, HSN)
- Precise, detailed product information
- Compliance badges visible

### 3. Mobile-First Responsive
- Always start with mobile breakpoint
- Scale up to tablet → desktop
- Touch-friendly buttons (min 44x44px)
- Stack layouts vertically on mobile

### 4. Visual Hierarchy
```
Priority 1: CTAs (orange gradient buttons)
Priority 2: Primary actions (teal buttons)
Priority 3: Secondary actions (outline buttons)
Priority 4: Tertiary actions (text links)
```

### 5. Consistency Rules
- Use h-full on cards in grid layouts for equal heights
- Maintain consistent icon sizes within sections
- Use flex-shrink-0 on icons to prevent squishing
- Always add hover states to interactive elements
- Group related information in cards

## 📋 Page Layout Template

```jsx
<div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
  {/* Header */}
  <header className="bg-white/95 backdrop-blur-sm shadow-sm sticky top-0 z-50 border-b border-gray-200">
    <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
      {/* Header content */}
    </div>
  </header>

  {/* Main Content */}
  <main>
    {/* Hero Section */}
    <section className="py-12 md:py-20 bg-gradient-to-r from-teal-600 via-teal-700 to-indigo-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero content */}
      </div>
    </section>

    {/* Content Sections */}
    <section className="py-12 md:py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-2xl md:text-4xl font-bold text-gray-900 mb-3 md:mb-4">Section Title</h2>
          <p className="text-base md:text-lg text-gray-600">Section description</p>
        </div>
        {/* Section content */}
      </div>
    </section>
  </main>

  {/* Footer */}
  <footer className="bg-gray-900 text-gray-300 py-12 md:py-16">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Footer content */}
    </div>
  </footer>
</div>
```

## 🚀 Implementation Checklist

When creating a new page:

- [ ] Use the color palette consistently
- [ ] Apply responsive text sizes (mobile → desktop)
- [ ] Implement responsive grids (1 col → 2 → 3/4)
- [ ] Add proper spacing (py-12 md:py-16 for sections)
- [ ] Include hover states on interactive elements
- [ ] Use h-full on cards in grids
- [ ] Add transitions (transition-all duration-300)
- [ ] Test at 375px (mobile), 768px (tablet), 1024px+ (desktop)
- [ ] Ensure buttons are touch-friendly (min 44x44px)
- [ ] Use icons from lucide-react consistently
- [ ] Add proper loading states
- [ ] Include error handling with status colors

## 📦 Reusable Components

Key components to reuse across pages:
- Button (variants: default, primary, secondary, outline, ghost)
- Card (with hover effects)
- Badge (status variants)
- Input fields (with icons)
- Section headers (with descriptions)
- Stats/metrics display
- Icon containers
- Loading spinners (teal colors)

---

**Last Updated:** 2026-12-05  
**Version:** 1.0.0  
**Applies to:** ProtonLabs B2B Chemical E-commerce Platform
