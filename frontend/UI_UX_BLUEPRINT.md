# UI/UX BLUEPRINT

## 1. Design Aesthetics & Layout Strategy
- **Theme:** "Premium Dark Mode". Deep obsidian backgrounds (`bg-gray-900`) contrasted with vibrant electric blue (`text-blue-400`) and neon green accents for battery metrics. 
- **Glassmorphism:** UI cards will utilize `backdrop-blur-md`, subtle translucent white/gray backgrounds (`bg-white/5`), and thin borders (`border-white/10`) to simulate frosted glass and depth.
- **Dynamic Interactions:** Heavy emphasis on hover states (`hover:scale-105`), micro-animations on buttons, and smooth route drawing on the map. The UI must feel "alive" and highly responsive.

## 2. Wireframe Descriptions
- **Trip Planner Map View:** A split-screen layout on desktop. The left 30% is a floating glass pane containing inputs (Origin, Destination, Battery SOC). The right 70% is a full-bleed interactive Mapbox/Google Maps canvas.
- **Route Results View:** A timeline/waterfall layout. Starting at Origin -> Topographical/Weather warnings -> Charging Stop 1 (with embedded Tourism cards) -> Destination. 
- **Analytics Dashboard:** A grid of BENTO-style cards of varying sizes. Top left shows a dynamic RAI gauge chart, top right shows the RRS score. The bottom spans a wide bar chart of energy consumed over the last 30 days.

## 3. Mobile Responsiveness Strategy
- **Mobile First:** The application must feel like a native iOS/Android app. 
- **Tab Bar:** The desktop sidebar collapses entirely into a bottom sticky tab bar on screens `< 768px`.
- **Card Stacking:** The side-by-side Map/Input view on desktop becomes stacked on mobile. Inputs sit in a bottom sheet that can be dragged up over the map canvas.

## 4. Accessibility (a11y) Considerations
- **Color Contrast:** Ensure neon accents against dark backgrounds pass WCAG AA standards (minimum 4.5:1 contrast).
- **Keyboard Navigation:** All interactive elements (especially the Map controls and POI cards) must be focusable via `tabindex`.
- **Screen Readers:** `aria-labels` must be used on all icon-only buttons (like theme toggles and settings gears).
- **Reduced Motion:** Respect `prefers-reduced-motion` CSS media queries for heavy map animations and page transitions.
