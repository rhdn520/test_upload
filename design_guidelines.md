# Design Guidelines for '꿈이자라는뜰' Platform

## Design Approach

**Selected System**: Material Design 3 with accessibility enhancements
**Rationale**: Utility-focused application requiring high accessibility, clear information hierarchy, and consistent patterns for users with cognitive challenges. Material Design provides proven patterns for form-heavy interfaces while maintaining visual clarity.

**Reference Inspiration**: KidsNote (for simplicity) + Notion (for structured data organization)

---

## Core Design Principles

1. **Clarity First**: Every interface element must have obvious purpose and clear labels
2. **Consistent Patterns**: Repeated interactions use identical visual treatments
3. **Trust Through Transparency**: AI suggestions and data connections are visually distinct and explained
4. **Gentle Accessibility**: High contrast, generous spacing, large touch targets (min 48px)

---

## Color Palette

### Light Mode
- **Primary**: 210 85% 45% (Trustworthy blue, used for primary actions and headers)
- **Primary Variant**: 210 75% 35% (Darker blue for hover states)
- **Secondary**: 150 60% 50% (Soft green for positive feedback, growth indicators)
- **Background**: 0 0% 98% (Warm off-white for reduced eye strain)
- **Surface**: 0 0% 100% (Pure white for cards and panels)
- **Border**: 220 15% 85% (Subtle gray for separators)
- **Text Primary**: 220 20% 15% (Near-black for readability)
- **Text Secondary**: 220 15% 45% (Medium gray for supporting text)
- **Success**: 140 60% 45% (Green for confirmations)
- **Warning**: 30 90% 55% (Amber for AI suggestions)
- **Error**: 0 75% 50% (Red for errors)
- **AI Highlight**: 45 95% 88% (Pale yellow background for AI-suggested text)

### Dark Mode
- **Primary**: 210 70% 60%
- **Background**: 220 20% 10%
- **Surface**: 220 18% 15%
- **Text Primary**: 0 0% 95%
- **Border**: 220 12% 25%

---

## Typography

**Font Families**: 
- Primary: 'Noto Sans KR' (excellent Korean character support, high readability)
- Secondary: 'Inter' (for Latin characters, numbers)

**Type Scale**:
- **Headline Large**: 32px / 700 / -0.5px (Page titles)
- **Headline Medium**: 24px / 600 / -0.25px (Section headers)
- **Body Large**: 18px / 400 / 0px (Record content, main text)
- **Body Medium**: 16px / 400 / 0px (Standard UI text)
- **Body Small**: 14px / 400 / 0.1px (Supporting information)
- **Label**: 12px / 500 / 0.5px uppercase (Form labels, metadata)

**Line Height**: 1.6 for body text, 1.3 for headlines

---

## Layout System

**Spacing Units**: Tailwind base-4 system (4, 8, 12, 16, 24, 32, 48, 64px)
- **Common spacing**: Use p-4, p-6, p-8 for padding; gap-4, gap-6 for grids
- **Section spacing**: py-12 (mobile), py-16 to py-24 (desktop)
- **Component margins**: mb-6, mb-8 between major sections

**Grid System**:
- Mobile: Single column, full-width cards with p-4
- Tablet (md:): 2-column for record listings, single column for forms
- Desktop (lg:): Max-width 1280px, 3-column for dashboards, 2-column for record details

**Containers**: max-w-7xl mx-auto for main content areas

---

## Component Library

### Navigation
- **Top App Bar**: Fixed position, 64px height, shadow-md
  - Left: Logo/Platform name
  - Center: Role indicator (교사/보호자/본인)
  - Right: Notifications bell, profile avatar
- **Bottom Navigation** (mobile only): 80px height, 4-5 primary actions with icons + labels

### Cards & Panels
- **Record Card**: Rounded-lg, shadow-sm, border-2 border-transparent, p-6
  - Header: Date/time, author role badge, privacy icon
  - Body: Text content, emotion cards, attached media grid
  - Footer: Comment count, AI neutralization indicator
  - Hover: border-primary transition
- **Emotion Card Selection**: Grid of 8-10 cards, each 100px × 100px
  - Rounded corners, large emoji/icon, label below
  - Selected state: border-4 border-primary, scale-105
- **AI Suggestion Panel**: bg-warning/10, border-l-4 border-warning, rounded-r-lg, p-4
  - Icon indicating AI processing
  - Original text (strikethrough) → Suggested text
  - Accept/Decline buttons (prominent vs. subtle)

### Forms & Inputs
- **Text Area**: min-h-48, rounded-lg, border-2, p-4, focus:border-primary focus:ring-4 focus:ring-primary/20
- **File Upload Zone**: Dashed border-2, rounded-lg, min-h-64, drag-drop area
  - Shows thumbnail grid below (max 20 images, max 5 files)
- **Emotion Selector**: Horizontal scrollable row on mobile, grid on desktop
- **Time Flag Selector**: Segmented control (등교 전 / 등교 중 / 하교 후) with radio button style

### Data Visualization
- **Timeline View**: Vertical timeline with date markers on left, cards on right
  - Connector line between linked records (dotted line from guardian → teacher)
  - Color-coded by time flag (morning/school/evening)
- **Causal Link Indicator**: Small modal/drawer showing connected record
  - Border-secondary, bg-secondary/5, with arrow icon linking to original

### Buttons
- **Primary**: bg-primary, text-white, px-8 py-3, rounded-lg, shadow-sm
- **Secondary**: bg-surface, border-2 border-primary, text-primary
- **Outline on Images**: backdrop-blur-sm bg-white/80, no hover interactions (button handles own states)
- **Icon Buttons**: 48px × 48px minimum touch target

### Notifications & Feedback
- **Toast**: Fixed bottom-right (desktop) or top-center (mobile), slide-in animation, auto-dismiss 5s
- **Badge**: Absolute positioned on notification bell, rounded-full, bg-error, text-white, min-w-5 h-5

---

## Animations

**Principle**: Use sparingly, only for feedback and state changes

- **Page Transitions**: 200ms fade-in
- **Card Hover**: 150ms scale-102 + shadow-md
- **AI Processing**: Subtle pulse on suggestion panel
- **Record Submit**: Success checkmark animation (500ms)
- **No auto-play animations**: Respect accessibility

---

## Images

### Hero Section (Login/Welcome Page)
- **Placement**: Full-width hero, 60vh on desktop, 50vh on mobile
- **Image Description**: Warm, inclusive photo showing diverse individuals engaged in learning/creative activities (painting, gardening, collaborative work). Soft natural lighting, authentic documentary style. Overlay with gradient from transparent to bg-primary/80 at bottom.
- **Text Overlay**: Centered, white text, large headline + subtitle, primary CTA button with backdrop-blur

### Dashboard Illustrations
- **Empty State Illustrations**: Simple, friendly line-art style illustrations when no records exist
  - "첫 기록 작성하기" - Person with pencil/notebook
  - "아직 댓글이 없어요" - Speech bubble icon
- **Role Badges**: Small icon avatars distinguishing 교사/보호자/본인 (teacher hat, home, person)

### Record Media Thumbnails
- **Grid Layout**: 2-column on mobile (gap-2), 3-4 column on desktop (gap-4)
- **Aspect Ratio**: 1:1 square thumbnails, rounded-md, object-cover
- **Overlay on Hover**: Dark overlay with expand icon

---

## Accessibility Features

- **Minimum Text Size**: 16px for body text (no smaller than 14px)
- **Touch Targets**: Minimum 48px × 48px
- **Color Contrast**: WCAG AA compliant (4.5:1 for text)
- **Focus Indicators**: 4px ring with offset, high contrast color
- **Screen Reader**: Semantic HTML, aria-labels for icons
- **Keyboard Navigation**: Logical tab order, visible focus states
- **Simplified Language**: Short sentences, clear labels, tooltips for complex features

---

## Key Screens Layout

### Teacher Dashboard
- Top app bar
- Summary cards row (오늘의 기록, 미확인 댓글, AI 제안 대기)
- Student tabs/filter
- Timeline of records (most recent first)

### Record Creation Form
- Full-screen modal or dedicated page
- Top: Student selector, date/time, privacy setting
- Main: Large text area with character count
- Below: Emotion card selector (horizontal scroll)
- File upload zone
- Time flag selector
- AI suggestion panel (if triggered, appears inline)
- Bottom: Cancel + Submit buttons (full-width on mobile)

### Record Detail View
- Card layout with full content
- Linked record (if exists) shown in bordered panel above/below
- Comment thread below
- Action buttons (Edit, Delete, Share) in dropdown menu

---

## Dark Mode Consistency

All form inputs, text fields, and interactive elements maintain consistent dark mode treatment with bg-surface, border-border colors. No floating white elements on dark backgrounds.