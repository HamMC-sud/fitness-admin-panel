# Kovi Admin Design Prototype

This is a **UI Prototype** for the Kovi Admin Panel. It is built with React, Vite, and TailwindCSS.
It contains **no backend logic** and uses hardcoded mock data for demonstration purposes.

## Project Structure

- `src/components/ui`: Reusable UI components (Buttons, Cards, Inputs, Tables, etc.)
- `src/components/layout`: Sidebar, Header, and App Layout wrapper.
- `src/pages`: Screen components (Dashboard, Users, Content, etc.)
- `src/theme`: Design tokens (Colors).

## Getting Started

0. **Configure API URL**
   Create `.env.local` in project root:
   ```bash
   VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
   ```

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Development Server**
   ```bash
   npm run dev
   ```

3. **Build for Production**
   ```bash
   npm run build
   ```

## Key Features (Visual)
- **Dark Mode**: The app is styled in a "Slate" dark theme.
- **Responsive**: Adapts to different screen sizes (though primarily desktop-focused).
- **Brand Colors**: Uses "Rose-600" as the primary action color.
