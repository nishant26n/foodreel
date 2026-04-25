# Matcha Social Feed

_Started 2026-04-23 08:05 UTC_

---

## User



## Assistant

I'll design FoodReels as an original, high-fidelity interactive prototype. Since you mentioned Instagram Reels, TikTok, and Zomato as inspiration, I'll take the *concepts* (vertical video feed, action rail, food-ordering CTA) and build an **original visual language** — not a copy of those apps' specific UI.

Let me ask a few quick questions to shape the direction, then build.

_[tool: questions_v2]_

## User

Questions answered:
- variations: One prototype + Tweaks to toggle styles
- aesthetic: Matcha + miso — off-black, muted green + mustard, calm and foodie
- screens: Decide for me
- feed_interaction: Decide for me
- price_info: Decide for me
- tweaks: Decide for me
- microinteractions: Heart burst on double-tap
- food_imagery: Decide for me
- feed_count: 12

## Assistant

Great direction. Building one polished prototype with the **Matcha + miso** aesthetic, with Tweaks to toggle a few styles.

My plan:
- **Aesthetic**: off-black (#0e0f0c), muted matcha green (oklch mid-chroma), warm miso mustard accent, cream type. Calm and foodie — not neon. Serif display pairing for dish names + clean sans for UI.
- **Screens**: Feed (primary), Upload (2-step), Profile (grid + saved tabs), Restaurant sheet (from Order CTA), Comments drawer. Bottom tab bar to navigate.
- **Feed interaction**: drag + scroll wheel + on-screen arrows, all working.
- **Price info**: glass pill with price/ETA/rating on the feed, CTA opens a restaurant sheet.
- **Imagery**: striped SVG placeholders labeled with dish/cuisine (matches the design system rule).
- **Tweaks**: accent swap, glass vs solid panel, info density, layout variant.
- **Micro-interactions**: heart burst on double-tap (primary), plus bookmark fill, progress bar, skeleton.
- **12 reels** with varied cuisines.

Let me lay this out.

_[tool: update_todos]_

_[tool: copy_starter_component]_

_[tool: read_file]_

Good. Now I'll build the app. Let me create the main HTML file and component files.

_[tool: write_file]_

_[tool: write_file]_

_[tool: write_file]_

_[tool: snip]_

Now let me build the Feed screen (the most important one):

_[tool: write_file]_

_[tool: write_file]_

_[tool: snip]_

_[tool: write_file]_

_[tool: write_file]_

_[tool: write_file]_

_[tool: write_file]_

_[tool: snip]_

_[tool: write_file]_

_[tool: done]_

_[tool: snip]_

_[tool: update_todos]_

_[tool: fork_verifier_agent]_

**FoodReels** — mobile prototype in the Matcha + miso aesthetic. Feed is the centerpiece with drag/scroll/keyboard navigation, single-tap play/pause, double-tap heart burst, glass action rail + info panel, and a CTA that opens a restaurant sheet. Upload is a 2-step flow (drop → encode → metadata), Profile has posts/saved tabs, and Comments has a working composer. Tweaks panel exposes accent color, glass/solid panel, density, and start tab.

## User

Add login/register page where it will ask for email and password.

## Assistant

_[tool: snip]_

_[tool: write_file]_

_[tool: str_replace_edit]_

_[tool: snip]_

_[tool: read_file]_

I need to add the loading dot animation keyframes and wire the auth screen into App.

_[tool: str_replace_edit]_

_[tool: read_file]_

_[tool: snip]_

_[tool: str_replace_edit]_

_[tool: done]_

Added a login/register screen as the entry point — email + password (with show/hide), name field for register, social login row, validation, and persistence so signed-in state survives reload. There's a "Sign out" link in the side panel to test the flow again.

_[tool: snip]_

_[tool: fork_verifier_agent]_

_[tool: snip]_

The auth screen is wired up and the prototype is ready to test.

