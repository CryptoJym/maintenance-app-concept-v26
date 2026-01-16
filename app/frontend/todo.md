# Upkeep App - Development Plan

## Design Guidelines

### Design References (Primary Inspiration)
- **Notion.com**: Clean dashboard, organized data presentation
- **Todoist.com**: Task management UI, calendar integration
- **Style**: Modern Professional + Enthusiastic Brand + Value-Focused

### Color Palette
- Primary: #10B981 (Emerald Green - growth, value, maintenance)
- Secondary: #059669 (Dark Green - trust, reliability)
- Accent: #F59E0B (Amber - attention, reminders)
- Background: #FFFFFF (White - clean, professional)
- Surface: #F9FAFB (Light Gray - cards/sections)
- Text: #111827 (Dark Gray), #6B7280 (Medium Gray - secondary)
- Success: #10B981 (Green)
- Warning: #F59E0B (Amber)
- Danger: #EF4444 (Red)

### Typography
- Heading1: Inter font-weight 700 (36px)
- Heading2: Inter font-weight 600 (28px)
- Heading3: Inter font-weight 600 (20px)
- Body/Normal: Inter font-weight 400 (14px)
- Body/Emphasis: Inter font-weight 600 (14px)
- Navigation: Inter font-weight 500 (14px)

### Key Component Styles
- **Buttons**: Primary (emerald green bg, white text), Secondary (white bg, emerald border), rounded-lg
- **Cards**: White background, subtle shadow, rounded-xl, hover: lift effect
- **Forms**: Clean inputs with focus states, emerald accent on focus
- **Calendar**: Grid layout with color-coded task priorities
- **Progress Indicators**: Green progress bars, percentage displays

### Layout & Spacing
- Dashboard: Sidebar navigation + main content area
- Card grid: Responsive (3 cols desktop, 2 tablet, 1 mobile)
- Section padding: 24px
- Component spacing: 16px gaps

### Images to Generate
1. **hero-home-maintenance.jpg** - Modern home exterior with well-maintained landscaping (Style: photorealistic, bright daylight)
2. **dashboard-preview.jpg** - Clean organized dashboard interface mockup (Style: minimalist, UI screenshot style)
3. **calendar-tasks.jpg** - Calendar with maintenance reminders highlighted (Style: photorealistic, close-up)
4. **value-savings.jpg** - Piggy bank or savings concept with home in background (Style: photorealistic, professional)

---

## Development Tasks

### 1. Project Setup & Configuration
- Install dependencies: @metagptx/web-sdk@latest, date-fns, lucide-react
- Configure routing with React Router
- Set up authentication flow with /auth/callback route
- Create base layout structure

### 2. Authentication & User Setup
- Create AuthCallback page for login token handling
- Implement protected routes
- Add login/logout functionality
- Create user profile context

### 3. Onboarding Quiz Flow
- Multi-step wizard component
- Step 1: Home information (address, square footage, year built)
- Step 2: Appliance selection (checkboxes for HVAC, water heater, dishwasher, washer, dryer, refrigerator, solar panels, roofing)
- Step 3: Appliance details (brand, model, purchase date, warranty for selected items)
- Step 4: Vehicle information (make, model, year, mileage)
- Progress indicator and navigation
- Save data to backend on completion

### 4. Dashboard Page
- Summary cards: Upcoming tasks count, overdue tasks, completed this month
- Task list with filters (All, Today, This Week, Overdue)
- Priority indicators (High/Medium/Low with color coding)
- Quick action buttons
- Calendar mini-view

### 5. Calendar View
- Full calendar component with month/week/day views
- Color-coded tasks by priority
- Click to view task details
- Add/edit task scheduling
- Integration with task schedules

### 6. Assets Management
- Home assets page with appliance cards
- Vehicle assets page with vehicle cards
- Individual asset detail pages showing:
  - Basic information
  - Maintenance history
  - Upcoming tasks
  - Document upload (warranty, manual)
  - Service provider recommendations

### 7. Task Management
- Task library browser (filter by category, frequency)
- Task detail view with DIY instructions
- Mark tasks as complete
- Add notes to completed tasks
- Reschedule tasks

### 8. Service Providers Directory
- List view with category filters
- Provider cards with rating, contact info
- Click to call/email functionality
- Link to provider website

### 9. Document Storage
- Upload warranty documents
- Upload manuals
- View/download documents
- Associate documents with assets

### 10. Notifications & Reminders
- Upcoming task notifications
- Overdue task alerts
- Warranty expiration warnings
- In-app notification center

### 11. UI Components
- Reusable card components
- Form components with validation
- Modal dialogs
- Toast notifications
- Loading states
- Empty states

### 12. Responsive Design
- Mobile-first approach
- Tablet optimization
- Desktop layout
- Touch-friendly interactions

### 13. Testing & Polish
- Test all user flows
- Verify data persistence
- Check responsive layouts
- Optimize performance
- Final lint check