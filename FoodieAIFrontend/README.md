# FoodieAI

A ChatGPT-inspired AI restaurant discovery and reservation platform built with Next.js and Tailwind CSS.

## Getting Started

First, install the dependencies:

```bash
npm install
```

Then, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the interface.

## Features

### ChatGPT-Inspired Interface

**Landing Page**
- Centered search bar with "What are you craving?" prompt
- Clean, minimal design with FoodieAI branding
- Example query suggestions
- Sign-in prompt for new users
- Search bar smoothly transitions to bottom after first query (like ChatGPT)

**Sidebar (Appears after first search)**
- Dark theme matching ChatGPT aesthetic
- Chat history with auto-generated titles (e.g., "omakase in shibuya")
- "New Chat" button to start fresh conversations
- Collapsible sidebar for more space
- Session timestamps
- Search through past chats

**Top Navigation**
- FoodieAI logo and branding
- **Sign In button** (top right) - opens modal for user registration
- **User Account dropdown** (when signed in) shows:
  - User profile information
  - All reservations with details (date, time, party size, confirmation)
  - Reservation management interface
  - Sign out option

### Core UX Flow

1. **Landing Experience** - Beautiful centered search bar asking "What are you craving?"

2. **First Query** - When user types and presses arrow button:
   - Creates new chat session with auto-generated title
   - Sidebar appears with chat history
   - Search bar moves to bottom
   - Interface transitions to chat view

3. **Restaurant Recommendations** - **3 restaurant cards displayed in parallel**:
   - High-quality food images
   - **Personalized Match Score (85-100%)** - unique to FoodieAI
   - Catchy phrases for each spot
   - Price range indicators
   - Popular dish highlights
   - Cuisine type badges
   - No painful scrolling needed

4. **Shuffle Recommendations**:
   - Type additional preferences conversationally
   - Click "New Recommendations" button for instant refresh

5. **Split-Screen Detail View**:
   - Click any card to see details on right panel
   - Chat history remains on left
   - Map placeholder (ready for Google Maps)
   - Contact information and hours

6. **Seamless Reservation Flow**:
   - Click "Make Reservation"
   - Select from 9 available time slots
   - Automatic booking with loading animation
   - Instant confirmation with details
   - Reservation appears in user account dropdown

### User Authentication

**Sign In Modal** - Accessible from top right:
- Full name (required)
- Email (required)
- Phone number (required)
- Credit card details (optional) - for restaurants that require card to hold reservation
- Clean, professional form design

**User Account Management**:
- Profile information display
- Complete reservation history
- Each reservation shows:
  - Restaurant name and cuisine
  - Date and time
  - Party size
  - Confirmation number
- Sign out functionality

### UI Features

- **ChatGPT-style interface** with dark sidebar and clean white chat area
- **Landing page** with centered search that transitions to bottom
- **Black text input** for better visibility while typing
- **Arrow icon button** instead of "Send" (matching ChatGPT)
- Beautiful orange gradient color scheme for branding
- **3-card parallel layout** for easy comparison
- **Match score system** instead of generic reviews
- Smooth animations and transitions
- Real-time message updates with typing indicators
- Professional restaurant presentation
- Reservation tracking with visual indicators

## Tech Stack

- **Next.js 15** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling with custom orange theme + dark mode sidebar
- **React 19** - UI library

## Project Structure

```
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Home page
│   └── globals.css         # Global styles & animations
├── components/
│   ├── ChatInterface.tsx           # Main orchestrator with landing & chat
│   ├── Sidebar.tsx                 # ChatGPT-style sidebar with history
│   ├── SignInModal.tsx             # User registration modal
│   ├── UserAccountDropdown.tsx     # Account & reservation management
│   ├── RestaurantCard.tsx          # Card with match score
│   └── RestaurantDetail.tsx        # Detail panel with reservations
├── types/
│   └── restaurant.ts       # All TypeScript interfaces
├── data/
│   └── mockRestaurants.ts  # Mock data with 6 restaurants
└── tailwind.config.ts      # Tailwind with orange theme
```

## How to Use

### First Time Experience
1. **Landing**: See centered search bar asking "What are you craving?"
2. **Type query**: e.g., "Italian restaurant for 4 people"
3. **Press arrow**: Submit and watch interface transform
4. **View results**: 3 cards appear side-by-side with match scores

### Chat Experience
1. **Sidebar appears**: Shows your current chat with auto-generated title
2. **Browse restaurants**: Compare 3 options without scrolling
3. **Shuffle**: Click "New Recommendations" or type more preferences
4. **Click card**: Split-screen opens with restaurant details

### Reservation Flow
1. **Make Reservation**: Click button in detail panel
2. **Select time**: Choose from available slots
3. **Instant booking**: Automatic confirmation
4. **Check account**: Dropdown shows all your reservations

### User Management
1. **Sign In**: Click top-right button
2. **Enter details**: Name, email, phone, optional card
3. **Account dropdown**: Click avatar to see profile & reservations
4. **New chat**: Start fresh conversation anytime

## Key Differentiators

- **ChatGPT-inspired UX**: Familiar, modern interface users already love
- **Landing to chat transition**: Smooth, delightful first-time experience
- **Match Score vs Reviews**: Personalized scores instead of generic ratings
- **3-Card Parallel Layout**: Compare all options at once
- **Conversational & Button Shuffle**: Flexible ways to explore
- **Instant Reservations**: One-click booking with immediate confirmation
- **Integrated Account**: Profile, payment, reservations all in dropdown
- **Chat History**: Every search is saved and searchable

## Development

Build for production:

```bash
npm run build
```

Start production server:

```bash
npm start
```

## Future Enhancements

- Real AI backend (OpenAI, Claude, etc.)
- Restaurant API integration (Yelp, Google Places, OpenTable)
- Google Maps in detail panel
- Actual reservation system (OpenTable, Resy)
- User authentication backend
- Persistent chat history storage
- Search functionality in sidebar
- Reservation modification/cancellation
- Email/SMS confirmations
- Push notifications
- Favorite restaurants
- Dietary preferences in profile
- Party size selection in booking
- Date/time picker for future reservations
- Review and rating system
- Photo uploads
- Social sharing
