# Snaptrip Design Guidelines

## Design Approach
**Reference-Based**: Instagram + Pinterest + Airbnb fusion
- Instagram's photo-first navigation and visual discovery
- Pinterest's aesthetic categorization and masonry grids
- Airbnb's clean cards and location-based design
- Emphasis on Gen Z aesthetic preferences with trendy, Instagram-worthy visual language

## Core Design Principles
1. **Photo-First Everything**: Images drive all interactions and discovery
2. **Aesthetic Clarity**: Clear visual categorization (Korean-style, moody, bright, minimalist)
3. **Instant Gratification**: Fast visual scanning with minimal text barriers
4. **Trend-Forward**: Modern Gen Z aesthetic with bold yet clean execution

## Typography
**Font Stack**: 
- Primary: Inter (clean, modern sans-serif via Google Fonts)
- Accent: DM Sans (softer, friendlier for UI elements)

**Hierarchy**:
- Hero Headlines: text-4xl to text-6xl, font-bold
- Section Titles: text-2xl to text-3xl, font-semibold
- Card Titles: text-lg to text-xl, font-medium
- Body Text: text-base, font-normal
- Captions/Meta: text-sm, font-normal
- Chat Messages: text-base, font-normal

## Layout System
**Spacing Primitives**: Tailwind units of 2, 4, 6, and 8
- Tight spacing: p-2, gap-2
- Standard spacing: p-4, gap-4, m-4
- Generous spacing: p-6, gap-6, m-6
- Section spacing: p-8, py-8, my-8

**Container Strategy**:
- Full-width: w-full
- Content: max-w-7xl mx-auto
- Cards/Components: max-w-sm to max-w-2xl

## Key Application Sections

### 1. Hero/Entry Section
- Full-width visual banner showcasing trending café photos in a subtle slideshow or static collage
- Centered upload CTA: "Upload a photo to discover your perfect spot"
- Large, prominent photo upload button with icon (camera/image)
- Subtext explaining AI analysis capability

### 2. Photo Upload & Analysis Interface
- Drag-and-drop zone with generous padding (p-8)
- Live preview of uploaded photos in grid layout
- AI analysis results displayed as aesthetic tags (pills/badges)
- Visual mood indicators (color swatches, emoji-style icons)

### 3. AI Chat Interface
- Chat bubble design (left-aligned for AI, right-aligned for user)
- Photo messages displayed as rounded image cards within chat
- Smooth transitions between messages
- Input area with photo attachment button
- Typing indicators and smooth scroll

### 4. Discovery Grid (Main Content)
- Pinterest-style masonry grid for café/spot cards
- Card design: rounded corners (rounded-xl), subtle shadow, hover lift effect
- Each card: large photo (aspect-ratio-square or 4:3), spot name, aesthetic tags, location
- 2-column mobile, 3-column tablet, 4-column desktop

### 5. Ranking Section
- Horizontal scrollable lists for different ranking categories
- Card style: wider format (landscape orientation)
- Ranking badge/number overlay on photos
- Category pills for filtering (Trending, New, Moody, etc.)

### 6. Spot Detail Page
- Full-width hero image of café/spot
- Sticky header with back button
- Photo gallery grid below hero
- Info sections: aesthetic tags, location map, atmosphere description
- "Similar Spots" recommendations grid

### 7. Filter & Search
- Top navigation bar with search input
- Filter chips for aesthetic categories (horizontal scroll on mobile)
- Location-based toggle (near me, by area)
- Results update dynamically

## Component Library

### Cards
- Photo Card: rounded-xl, overflow-hidden, shadow-lg, hover:shadow-xl transition
- Info overlay: gradient from transparent to black at bottom
- Text always on gradient for readability

### Buttons
- Primary: Large, rounded-full, prominent (bg blur when on images)
- Secondary: Outline style, rounded-full
- Icon buttons: Circular, p-3, centered icon
- Upload button: Extra large with camera icon

### Tags/Pills
- Aesthetic tags: rounded-full, px-4 py-2, small text
- Each aesthetic gets consistent styling (Korean=soft pink accent, Moody=dark accent, etc.)

### Navigation
- Bottom tab bar (mobile): Home, Discover, Chat, Profile
- Top header: Logo left, search center, user profile right

### Chat Bubbles
- AI messages: rounded corners (except bottom-left), max-w-md
- User messages: rounded corners (except bottom-right), max-w-md
- Photo attachments: rounded image preview

## Images

### Hero Section
Large, high-quality collage or slideshow featuring:
- Aesthetic café interiors (Korean-style white minimalist, moody dark spaces)
- Instagram-worthy food presentations
- Beautiful travel spots with unique architecture
- Gen Z models enjoying trendy locations
Style: Clean, bright, aspirational photography

### Discovery Grid
Each card requires:
- Café exterior or interior shot
- Food/drink presentation photos
- Atmosphere/vibe shots
All images should exemplify the aesthetic category (moody, bright, minimalist, etc.)

### Spot Detail Pages
Gallery including:
- Multiple interior angles
- Signature menu items
- Outdoor seating areas
- Detail shots (latte art, decor, lighting)

### Chat Interface
- AI avatar: Simple geometric icon or abstract shape
- User uploads: Inline photo previews

## Mobile-First Considerations
- Single column layouts stack naturally
- Bottom navigation for thumb-friendly access
- Large tap targets (min h-12 w-12)
- Generous padding around interactive elements
- Horizontal scrolling for rankings/categories
- Full-screen photo upload interface
- Swipeable photo galleries

## Interaction Patterns
- Smooth page transitions (fade, slide)
- Pull-to-refresh on discovery feed
- Infinite scroll for café grid
- Skeleton loading states for images
- Optimistic UI updates in chat
- Haptic-style visual feedback on interactions (subtle scale on press)