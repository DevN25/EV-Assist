# DESIGN SYSTEM REFERENCE

## 1. Core Colors
- **Primary (Electric Blue):** `bg-primary` / `text-primary` (Tailwind Blue-500)
- **Secondary (EV Cyan):** `text-cyan-400` / `bg-cyan-400`
- **Background (Obsidian):** `#050505` (Main Body) and `#0A0A0A` (Cards / Surfaces)

## 2. Typography
- **Headings:** `font-bold` to `font-extrabold` with `tracking-tight` for a modern, sleek SaaS appearance.
- **Body:** Standard React sans-serif (Inter/System) with `text-gray-400` for secondary readable text.

## 3. Borders & Radii
- **Cards & Inputs:** `rounded-lg` or `rounded-xl`.
- **Borders:** `border-gray-800` is used universally to establish faint structural lines between dark surfaces without overpowering the content.

## 4. Shadows & Glows
- We avoid traditional drop shadows on black backgrounds. Instead, we use Colored Glows:
- `shadow-lg shadow-blue-500/20` on Primary Buttons to create a "Neon EV" bleeding light effect.

## 5. Glassmorphism Rules
- **Allowed:** `GlobalModal`, `ToastContainer`, `Navbar` (if sticky), `MobileBottomNav`.
- **Implementation:** `bg-black/60 backdrop-blur-md border border-gray-800`.
- **Forbidden:** Standard static cards (`VehicleCard`, `MetricCard`) to ensure layout performance and prevent muddy overlapping colors.
