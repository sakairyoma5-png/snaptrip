# Snaptrip - AI-Powered Photo-Based Travel & Cafe Discovery App

## Overview
Snaptrip is an AI-powered travel and cafe discovery app for Gen Z. Users upload photos, and AI analyzes their aesthetic preferences to recommend Instagrammable cafes and travel spots.

**Key Capabilities:**
*   **AI-driven Recommendations:** Utilizes photo analysis to understand user aesthetics and suggest relevant spots.
*   **Dual User Base:** Caters to both general users (spot discovery) and store owners (business management, promotion).
*   **Monetization:** Employs a freemium model for businesses, with additional revenue streams from featured collections and event postings.
*   **Dynamic Content:** Features trending spots, new arrivals, and aesthetic-based filtering for personalized experiences.

**Business Vision & Market Potential:** Snaptrip aims to become the go-to platform for young adults seeking aesthetically pleasing locations, leveraging AI to bridge personal style with real-world experiences. The freemium and premium features for businesses provide a scalable revenue model, while continuous content updates via featured collections and events ensure user engagement.

## User Preferences
I prefer simple language and clear, concise explanations. I want iterative development, with small, testable changes. Please ask before making any major architectural changes or introducing new dependencies. I prefer detailed explanations for complex logic. Do not make changes to the `shared/schema.ts` file without explicit instruction.

## System Architecture

### UI/UX Decisions
*   **Frontend Framework:** React with TypeScript for a robust and scalable user interface.
*   **Styling:** Tailwind CSS and shadcn/ui for modern, responsive, and customizable designs.
*   **Navigation:** Bottom navigation bar for core user functionalities, including a dedicated map page.
*   **Design Principles:** Emphasis on visual appeal, "Instagrammable" aesthetics, and intuitive user flows.
*   **Feature Presentation:** Clear categorization of spots by aesthetics (e.g., Korean, Moody, Botanical) and dynamic rankings (trending, new).

### Technical Implementations
*   **Frontend:** React, TypeScript, Tailwind CSS, shadcn/ui, wouter for routing, TanStack Query for state management.
*   **Backend:** Express.js, Node.js for API services.
*   **Database:** PostgreSQL with Drizzle ORM for type-safe and efficient data management.
*   **Authentication:** JWT and bcrypt for secure user and owner authentication.
*   **Mapping:** Leaflet (react-leaflet) for interactive map-based spot discovery, integrated with Geolocation API for proximity-based recommendations.
*   **Analytics:** Collection of spot/menu view events for owner insights and platform-wide statistics.
*   **Admin Panel:** Dedicated interface for managing pending owner approvals, content moderation (hide/unhide spots/menus), and platform analytics.
*   **Monetization Logic:** Implementation of freemium tiers (Free, Pro), subscription management via Stripe, and one-time payment flows for featured content and events.
*   **Event System:** Templated event creation (seasonal, workshop, collaboration) with conditional input fields for owners.

### Feature Specifications
*   **User Features:** Photo analysis for aesthetic recommendations, AI chat for search, aesthetic categories, spot search/filter, save/visit history, spot/menu rankings, user authentication.
*   **Store Owner Features (Freemium):**
    *   **Free:** Store/menu management (drafts), unlimited draft creation.
    *   **Pro:** Public publishing of stores/menus, inclusion in rankings, insights dashboard (views, favorites, visits), Stripe customer portal access, featured collection application, event posting.
*   **Additional Monetization:** Feature Campaign applications (¥30,000 after completion), Event postings (one-time fees).
*   **Feature Campaign System:** Admin creates themed campaigns (募集) with title/theme/description. Owners apply with up to 3 photos. Admin selects up to maxSpots (default 3) applications. Payment after completion. Wave system for follow-up campaigns from closed ones.
*   **Administrator Features:** Owner approval/rejection, content visibility control (hide/unhide), platform statistics.

### System Design Choices
*   **Modularity:** Project structured into `client`, `server`, and `shared` directories for clear separation of concerns.
*   **API-driven:** Comprehensive RESTful API endpoints for all functionalities, separating public, authenticated user, owner, and admin access.
*   **Scalability:** Use of Node.js/Express and PostgreSQL for a scalable backend, with TanStack Query optimizing frontend data fetching and caching.
*   **AI Integration:** Centralized AI logic in `server/ai.ts` for managing OpenAI Vision API and GPT-4o interactions.

## External Dependencies
*   **AI:** OpenAI GPT-4o (via Replit AI Integrations) - for photo analysis and AI chat.
*   **Payment Gateway:** Stripe (via Replit AI Integrations) - for subscription management (Pro Plan) and one-time payments (featured collections, events).
*   **Database:** PostgreSQL - primary data storage.
*   **Mapping:** Leaflet (react-leaflet) - for interactive map display.
*   **Charting:** recharts - for displaying analytics data (e.g., daily trends).
*   **Authentication:** bcrypt (for password hashing), JWT (JSON Web Tokens for user/owner authentication).