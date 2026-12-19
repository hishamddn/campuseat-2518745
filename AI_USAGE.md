# AI usage log

Using AI never costs marks; a vague or missing log does.
Add a new section every week, before you tag. Did not use AI? Write "None" under Tool(s).

## Week 1

- Tool(s): None
- What I asked for: N/A
- What I kept, changed or rejected, and why: N/A
- One thing the AI got wrong and how I fixed it: N/A

## Week 2

- Tool(s): Gemini
- What I asked for: Help setting up the personal feature for my matric digit feature (5 - Daily special).
- What I kept, changed or rejected, and why: Kept the suggested SpecialBanner layout and hooked its button into handleAddToCart so specials go straight into the cart. Kept the data structure for my vendor with 8 items across 3 categories.
- One thing the AI got wrong and how I fixed it: It didn't include a guard check for when a vendor has no special item, which caused undefined errors. I added an `if (!specialItem) return null` check at the top of SpecialBanner.

## Week 3

- Tool(s): Gemini
- What I asked for: handling cart quantities/totals with reduce, and adding a live countdown timer to the special banner. Later asked how to fix duplicate items between the banner and the menu grid.
- What I kept, changed or rejected, and why: Kept the AbortController fetch pattern and the cart line logic ({ item, qty }). For the special item, instead of removing it from the menu grid entirely, I went with a flash-deal approach: gave the banner a discounted price with the original price struck through, while keeping the regular price on the normal menu card.
- One thing the AI got wrong and how I fixed it: The AI initially hardcoded the countdown end time to 22:00 inside the component and left the button active even after the timer hit "Deal ended." I added an `endsAt` field to each special in vendors.json so vendors can have different deadlines, and disabled the banner button once the countdown reaches zero.

## Week 4

- Tool(s): Gemini
- What I asked for: How to implement React Router, custom hooks (useLocalStorage, useVendors, useCart), CartProvider context with localStorage, and the Week 4 personal feature step (displaying today's specials on the home page with deep links to vendor pages).
- What I kept, changed or rejected, and why: Extracted cart and order state into CartProvider so components consume it via useCart() without prop drilling. Kept try/catch blocks in useLocalStorage to prevent JSON parsing errors. Added the specials showcase on HomePage.
- One thing the AI got wrong and how I fixed it: Verified that imports come directly from 'react-router' rather than 'react-router-dom'.

## Week 5

- Tool(s): Gemini
- What I asked for: Help completing the AuthProvider login/logout TODOs, wiring ProtectedRoute with redirect state, and updating the digit 5 Daily Special feature to show personalized greetings for signed-in users and a login link for guests.
- What I kept, changed or rejected, and why: Kept the onAuthStateChanged listener with unsubscribe cleanup in AuthProvider and loading check in ProtectedRoute so protected pages don't flash before auth finishes loading. Updated both SpecialBanner and HomePage to hide specials from guests.
- One thing the AI got wrong and how I fixed it: When setting up AuthProvider.jsx, AI left out importing `useState` from `'react'`, which threw an `Uncaught ReferenceError: useState is not defined` until I added it at the top of the file.

## Week 6

- Tool(s): Gemini
- What I asked for: I asked for help debugging a "Too many re-renders" infinite loop in useVendors.js. And updating my Digit 5 daily special countdown which are in SpecialBanner.jsx and VendorPage.jsx. And to read from Firestore Timestamp and collectionGroup.
- What I kept, changed or rejected, and why: Because Firestore automatically returns documents sorted alphabetically by their Document ID, I changed the vendor sorting on HomePage.jsx so my shop SedapCorner displays first instead of sorting alphabetically after my classmates' vendor IDs, and set specialEndsAt directly as a timestamp field in the Firestore Console.
- One thing the AI got wrong and how I fixed it: When updating SpecialBanner.jsx and vendors.json to use specialEndsAt, the  date string format caused `NaN:NaN:NaN` / `Invalid end time` after seeding because `public/api/vendors.json` hadn't been synced and `Timestamp` wasn't imported yet, so I configured the field directly as a Firestore `timestamp` in the console.


## Week 7

- Tools used: Gemini and GitHub Copilot.
- What I asked: I asked for help completing the Week 7 TODOs, connecting my Digit 5 daily special (`specialEndsAt` and `discountPrice`) to the vendor dashboard, and troubleshooting why the Home page specials disappeared after publishing security rules.
- What I kept or changed: I implemented the TODO which is role-checking logic, status progression, and the create, update, and delete security rules for orders in firestore.rules.
- One thing the AI got wrong: When the Home page daily specials disappeared, Gemini initially assumed the special data needed to be moved onto the "vendors/{vendorId}" document and suggested rewriting multiple components. FOrtunately, the data was already fine. I just needed to add a collectionGroup read rule (match /{path=**}/menu/{itemId}) in firestore.rules to allow resource.data.special == true queries.


## Week 8

- Tools used: Gemini
- What I asked: I asked for an overview of the Week 8 lab sheet, step by step help checking before and after re-renders in the React DevTools Profiler, setting up Vitest, deploying the site to Firebase Hosting, and guidance on writing fake-timer tests for my Digit 5 daily special countdown feature.
- What I kept or changed: I used the same method so the items that were added to the cart do not re-render again. I also changed the way the cart actions flow, so now the menu cards do not re-render anymore. Then I took out the countdown logic and put it in a separate part, so I can test it easily with fake timers. I did not change my banner layout or the UI text.
- One thing the AI got wrong: When I shared my second Profiler screenshot, the AI focused on the timer tick and suggested switching commits while overlooking that I had not actually clicked the button to add an item to the cart during that recording. so I had to re-record properly to get a valid "after" screenshot.