# Design System: The Botanical Collector’s Ledger
 
## 1. Overview & Creative North Star
The Creative North Star for this design system is **"The Living Archive."** 
 
We are moving away from the cold, clinical nature of digital encyclopedias toward a high-end, editorial experience that feels like a modern collector’s physical ledger. The design philosophy rejects the rigid, boxy constraints of standard web frameworks in favor of **Organic Asymmetry**. 
 
By utilizing overlapping images, generous whitespace (the "breathing room" of a garden), and a hierarchy that prioritizes elegant serif typography, we create a sense of quiet authority. This system isn't just a database; it is a curated botanical journey where the UI recedes to let the specimens—the flowers—take center stage.
 
---
 
## 2. Colors: The Botanical Palette
Our palette is rooted in the natural world, utilizing deep forest tones and soft petal accents to guide the user’s eye.
 
### Tonal Logic
- **Primary (`#324f2c`):** Use this for core brand moments and primary actions. It represents the "stem" and "leaf"—the grounding force of the system.
- **Secondary (`#675686`):** Our lavender-inspired accent. Use this for discovery elements, highlighting rare species, or interactive "blooms."
- **Tertiary (`#623e3f`):** A muted rose/earth tone used sparingly for delicate warnings or specialized botanical categories.
 
### The "No-Line" Rule
**Explicit Instruction:** Sectioning must never be achieved through 1px solid borders. To define boundaries, use background color shifts. A section might transition from `surface` (`#fbf9f5`) to `surface-container-low` (`#f5f3ef`) to create a soft, sophisticated "break" in content without the "grid" feel of a standard website.
 
### Signature Textures
- **The Gradient Bloom:** For hero backgrounds or main CTAs, use a subtle linear gradient from `primary` (`#324f2c`) to `primary-container` (`#496742`). This adds a sense of organic depth that flat color cannot replicate.
- **Glassmorphism:** For floating navigation or overlays, use `surface` at 80% opacity with a `20px` backdrop-blur. This mimics the effect of a frosted glass specimen slide.
 
---
 
### 3. Typography: The Editorial Voice
We use a "High-Contrast Scale" to evoke the feel of a vintage botanical print brought into the modern era.
 
- **Display & Headlines (Newsreader):** This sophisticated serif is our "Curator." It should be set with generous leading. Use `display-lg` (3.5rem) for hero moments to create a bold, editorial impact.
- **Body & Labels (Manrope):** Our "Scientist." A clean, highly legible sans-serif. Manrope provides a modern, functional counterpoint to the classic serif, ensuring that even dense botanical descriptions are easy to digest.
 
**Hierarchy Note:** Always pair a `headline-lg` serif with a `label-md` sans-serif (all caps, tracked out +10%) for a premium, cataloged aesthetic.
 
---
 
## 4. Elevation & Depth: Tonal Layering
In this system, depth is biological, not mechanical. We avoid harsh drop shadows in favor of **Ambient Light**.
 
- **The Layering Principle:** Instead of shadows, stack surface tiers. Place a `surface-container-lowest` card (pure white `#ffffff`) on top of a `surface-container` (`#efeeea`) background. This creates a "soft lift" that feels like a sheet of fine paper resting on a stone desk.
- **Ambient Shadows:** For floating elements (like a specimen card), use a shadow color tinted with our `on-surface` color (`#1b1c1a` at 5% opacity) with a blur radius of `32px`. It should feel like a soft glow, not a dark edge.
- **The Ghost Border:** If a container needs further definition, use a "Ghost Border": the `outline-variant` (`#c3c8bd`) at **15% opacity**.
 
---
 
## 5. Components: Primitives & Patterns
 
### Buttons
- **Primary:** High-contrast `primary` (`#324f2c`) with `on-primary` (`#ffffff`) text. Shape: `xl` roundedness (1.5rem) for a smooth, pebble-like feel.
- **Secondary:** `surface-container-highest` background with `primary` text. No border.
- **Tertiary:** Text-only with a subtle `secondary` underline that expands on hover.
 
### Cards & Specimen Lists
- **Rule:** Forbid divider lines. Separate list items using `0.75rem` of vertical whitespace or alternating `surface` and `surface-container-low` backgrounds.
- **Specimen Cards:** Use `lg` (1rem) rounded corners. Images should slightly "bleed" over the edge of the card container or overlap with the title typography to break the "boxed-in" feel.
 
### Input Fields
- **Styling:** Use `surface-container-low` for the fill. Instead of a 4-sided border, use a 2px bottom-border in `outline-variant` that transforms to `primary` upon focus.
 
### Additional Signature Components
- **The "Petal" Chip:** Selection chips for plant families (e.g., *Rosaceae*). Use `secondary-container` with `full` rounded corners (pill-shaped).
- **The Botanical Timeline:** A vertical progress indicator for growth cycles, using a thin `primary-fixed` line and `primary` circular nodes.
 
---
 
## 6. Do's and Don'ts
 
### Do:
- **Do** use intentional asymmetry. Align a heading to the left and an image to the right, but let the image "hang" slightly lower than the text baseline.
- **Do** lean into `surface-bright` and `surface-container-lowest` to create a clean, airy, high-end educational feel.
- **Do** use `Newsreader` for any text that is meant to be "savored"—quotes, flower names, or historical anecdotes.
 
### Don't:
- **Don't** use 100% black (`#000000`). Always use `on-background` (`#1b1c1a`) to keep the "ink-on-paper" softness.
- **Don't** use sharp 90-degree corners. Everything in nature is slightly weathered; stick to our `sm` to `xl` roundedness scale.
- **Don't** crowd the layout. If a page feels busy, add `surface` space. High-end design is defined by the luxury of "empty" space.
