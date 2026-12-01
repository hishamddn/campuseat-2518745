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