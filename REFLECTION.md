# Week 1 reflection

1. What is the difference between building a UI imperatively (plain DOM code) and declaratively (React)?
   answer: the core difference is imperative UI(plain DOM) is tells the browser how to change the interfaces step by step. while declaratively (React) describe what the interface should look like for given step

2. Why must a component name start with a capital letter?
   answer: to differentiate custom React components from built-in HTML tags.

3. What does a fragment <>...</> do, and why not just use a <div>?
   answer: Fragment group multiple elements together without adding extra HTML node. The browser consumes less memory because it has fewer HTML elements to render. <div> also achive grouping but it introduces an unnecessary HTML element to a webpage. Extra <div> wrappers could cause CSS layout break like flexbox and grid, which rely on direct parent-child relationships.

4. Name one benefit of splitting the UI into small components.
   answer: reusability, which allows to use the same component across multiple pages of an application without duplicating code

## Week 2

- What I did: Split the big layout into smaller files like VendorCard, MenuList, and MenuItemCard, and added the basic banner for my stall.
- Challenges: Passing functions like `handleAddToCart` up and down between components without getting confused with parameters.
- What I learned: If two components need the same data (like the menu and the cart counter), that data must live in their parent component.

## Week 3

- What I did: Moved my menu items into `vendors.json`, fetched it on page load, and added the ticking countdown timer to the special banner.
- Challenges: Figuring out how to stop the timer from running in the background when leaving the page, and disabling the button once the deal ended.
- What I learned: Any background task like `setInterval` or `fetch` needs a cleanup return in `useEffect`, or it keeps running and causes errors.

## Week 4

- What I did: Set up multi-page navigation using React Router (`/`, `/vendor/:id`, `/cart`, `/orders`) and moved the cart into Context so it saves to localStorage.
- Challenges: Understanding how `<Outlet />` works and making sure the cart didn't reset to zero every time I refreshed the page.
- What I learned: Context is way easier than passing props through five different files, and `useLocalStorage` lets user data survive a browser reload.

## Week 5

- What I did: Set up Firebase Auth, AuthContext, protected routes and update my digit 5 special features to show personalized greetings for signed-in users and a login link for guests.
- Challenges: ran into a ReferenceError because I missed importing useState in AuthProvider.jsx, and I had to make sure RegisterPage.jsx checked the minimum name length before setting the button to its loading state. Setting up the route redirect so guests get sent back to /cart or /orders after logging in also took careful checking.
- What I learned: I saw how AuthContext and useAuth follow the exact same pattern as my shopping cart context from Week 4.


## Week 6
1. Explain, step by step, what happens from the moment you click Place order until the new order appears on your Orders page.
Name the functions in your own code that run, and say why you never call setOrders yourself.

answer = When click Place Order and submit the checkout form on CartPage, handlePlaceOrder() runs and awaits placeOrders(user, cart, details) in src/services/orders.js. Inside placeOrders(), the cart items are grouped by vendorId using a Map, and a writeBatch(db) creates one new order document per vendor in the top-level orders collection with status: 'Received' and createdAt: serverTimestamp(). Once batch.commit() finishes, CartPage runs clearCart() to empty the local cart and calls navigate('/orders') to open OrdersPage. On OrdersPage, the useMyOrders hook already has an active onSnapshot listener running through subscribeToMyOrders(uid) that filters orders where studentUid == uid.
As soon as Firestore saves the new batch, onSnapshot run automatically and passes the updated order list into setOrders, so I never call setOrders manually after placing, updating, or cancelling an order.

2. Why is orders a top-level collection, and why does each order copy vendorName and each item’s name and price instead of storing only IDs?

= orders as a top-level collection makes it much easier to filter orders directly by studentUid for students or by vendorId for stalls without having to search inside nested subcollections. I copy vendorName along with each item's name and price into the order document so it acts like a permanent receipt. So even if Sedap Corner changes the price or name of Chicken Chop on the menu later, my past orders will still show what I actually paid. It also keeps OrdersPage fast because it can display everything from a single order document without needing extra reads from the vendors collection.

3. Your personal feature: which Firestore path and fields hold its data, and which line of your code reads it? Paste that line.

= My personal feature data is stored in Firestore at the path vendors/{vendorId}/menu/{itemId}. specifically vendors/2518745-SedapCorner/menu/2518745-sid-1 for Chicken Chop. with boolean field special: true and thespecialEndsAt timestamp field. On VendorPage, the menu items are read live via subscribeToMenu in src/services/vendors.js, and on HomePage, active specials across all stalls are read via subscribeToSpecials. Inside src/components/SpecialBanner.jsx, the countdown reads the Firestore Timestamp using this line:

const endMillis = specialItem?.specialEndsAt?.toMillis?.()

4. Bug encountered today

What happened: When changing the Daily Special banner to Firestore, the countdown initially displayed "Ends in:"  blank. And then "Ends in:NaN:NaN:NaN". and also Invalid end time after try seeding.

Cause: SpecialBanner.jsx was still reading the old Week 4 string field specialItem.endsAt ("22:00"), and public/api/vendors.json had not been updated to specialEndsAt before running /seed.

Fix: Updated SpecialBanner.jsx to read specialItem?.specialEndsAt?.toMillis?.(), added a Number.isFinite(endMillis) guard, and set specialEndsAt as a Firestore timestamp type on 2518745-sid-1 so editing the timestamp in the console updates the countdown live.

## Week 7
# 1. One rule from firestore explained
= 
```javascript
match /menu/{itemId} {
   allow read: if true;
   allow write: if isAdmin() || (signedIn() && vendorOwner(vendorId) == request.auth.uid);
}
```
In my firestore.rules, the block controls who can read and modify dishes inside a shop

The "allow read: if true;" line lets anyone including logged-out guests browse menu items on the storefront. The allow write: line covers creating, updating, and deleting dishes. It checks two conditions separated by ||. isAdmin() allows an admin account to manage menu items if necessary. Second, "signedIn() && vendorOwner(vendorId) == request.auth.uid" makes sure the person is logged in and that their user ID matches the ownerUid saved on that specific stall which is 2518745-SedapCorner. If a student or another vendor tries to change a price or delete an item, both checks fail and Firebase immediately blocks the request with a permission-denied error.
 
# 2. For users, vendors, menu and orders: who can read and who can write each one, according to your rules?
- users = Only the user themselves or an admin can read a profile. Users can create their own profile on signup only if role == 'student', and they can update their own document only as long as they do not change their role, while only an admin can change roles or delete user profiles.
- vendors = Anyone can see approved shop, while admins and the person who applied can also see pending applications. A logged-in student can apply to open a stall as long as "approved: false" and ownerUid matches their own ID. Once submitted, only an admin can approve the shop (approved: true), while the shop owner can update other shop details without touching `approved` or `ownerUid`. Only admins can delete stalls.
- menu: Anyone can read menu items (allow read: if true), and collection-group queries can read items where special == true. Only the shop's vendorOwner(vendorId) or an admin can create, update, or delete menu items.
- orders: Only the student who placed the order, the vendor who owns the shop, or an admin can read an order. A signed-in student can create an order with their own studentUid, initial status 'Received', and the shop's real vendorOwnerUid. Once created, the vendor can update only the status field, while the student can update only pickupTime or cancel the order while its status is still 'Received'.

# 3. Why hiding vendor buttons in React is not enough
= Hiding the vendor button or "Add item" button with conditional rendering only changes what appear in the browser's user interface. it does not protect the database itself. Because Firebase configuration keys are public, any student with basic web knowledge can open the browser's Developer Tools and call updateDoc() directly against Firestore to lower a dish's price or change their own role to admin. firestore.rules is what actually stops this because Google's servers evaluate those rules on every incoming read and write request before touching the database, and reject any unauthorized request with permission-denied. 


## Week 8
# 1.List my tests (at least 3). For each: what it checks, and what bug it would catch.
In Week 8, I added four Vitest test files. There are 11 tests and all of them pass. They cover pure logic, React components, route protection, and my personal feature.
- src/tests/validation.test.js (3 tests): This checks that validateCheckout accepts a complete order, shows every missing field, and rejects a pickup time outside opening hours like 23:15. It can catch a bug if someone changes the form rules or the opening hours by mistake.
- src/tests/MenuItemCard.test.jsx (3 tests): This shows MenuItemCard with the item name and the price with two decimals (RM). It also checks that onAdd is called with the item when I click, and that the button is disabled and says "Sold out" when the item is not available. It can catch broken props, or a bug that lets students add sold-out food.
- src/tests/ProtectedRoute.test.jsx (2 tests): I mock useAuth to check that guests go to /login, and signed-in users can open /orders. It can catch a route leak, and I do not need the real Firebase to test it.
- src/tests/features.test.js (3 tests): I use vi.useFakeTimers() to test my Digit 5 formatCountdown helper. The cases are 2 hours 5 minutes left (02:05:00), less than 1 minute left (00:00:45), and a deal that already ended ("Deal ended"). It can catch timer math bugs and a broken expired-deal state.

# 2.my deployment: the steps i ran, my live URL, and one problem i hit (e.g. 404 on refresh) with its fix.
To deploy CampusEats, I ran firebase login and firebase init hosting. I chose my existing project (campuseats-2518745) and set dist as the public directory. I said yes to the single-page app rewrite to /index.html, and I turned off automatic GitHub deploys. Then I added "deploy": "npm run build && firebase deploy" to package.json, ran npm run build, and deployed. My live URL is https://campuseats-2518745.web.app.

One problem I had during npm run deploy was Error: Error reading rules file firestore.rules. The reason is firebase.json pointed to a firestore.rules file, but the file was not in my project root. I fixed it by creating the rules file. After that, the live site works and deep links like /orders open normally without a 404.

# 3.One decision from Weeks 5–8 i would make differently now, and why.
= If I start Weeks 5–8 again, I would write and test my Firestore security rules together with every query, not finished them down after the features are finished. In Week 7, when I added the security rules, all the daily specials on my Home page suddenly disappeared. The reason is I did not write a collectionGroup rule on /{path=**}/menu/{itemId} that allows reads when resource.data.special == true. I spent extra time to debug why a feature that worked fine before suddenly broke, even though I did not change the UI code at all. If I design each query and its rule at the same time, I can catch the problem immediately and I do not need to troubleshoot silent permission errors later.