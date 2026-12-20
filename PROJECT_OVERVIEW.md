# Zwiggy Project Overview

## 1. Project Purpose

Zwiggy is a full-stack food ordering and delivery application.

It supports three roles:

- **User:** browses shops and food items, adds items to a cart, places orders, pays online or with COD, tracks orders, and rates items.
- **Owner:** creates and edits a shop, manages food items, receives new orders, and updates order status.
- **Delivery Boy:** receives nearby delivery assignments, accepts an assignment, shares live location, sends a delivery OTP, and verifies it when the order is delivered.

## 2. Technology Stack

### Frontend

| Technology | Use |
|---|---|
| React 19 | UI components |
| Vite 7 | Development server and production build |
| React Router DOM 7 | Page routing |
| Redux Toolkit and React Redux | Application state management |
| Axios | REST API requests |
| Tailwind CSS 4 | Styling |
| React Icons | UI icons |
| Leaflet and React Leaflet | Maps and map markers |
| Socket.IO Client | Real-time orders and delivery location |
| Firebase Authentication | Google sign-in |
| Razorpay Checkout | Online payment UI |
| Recharts | Delivery analytics chart |
| React Spinners | Loading indicators |

### Backend

| Technology | Use |
|---|---|
| Node.js | Server runtime |
| Express 5 | REST API server |
| MongoDB with Mongoose 8 | Database and schemas |
| Socket.IO | Real-time events |
| JWT | HTTP-only authentication cookie |
| bcryptjs | Password hashing |
| cookie-parser | Reads the authentication cookie |
| CORS | Allows configured frontend origins |
| Multer | Handles image uploads |
| Cloudinary | Stores shop and item images |
| Nodemailer | Sends password-reset and delivery OTP emails through Gmail |
| Razorpay | Creates and verifies online payment orders |

## 3. Repository Structure

```text
backend/
  index.js                 Express, HTTP server, CORS, route and Socket.IO setup
  socket.js                Delivery identity, location, and disconnect events
  config/db.js             MongoDB connection
  controllers/             Route request and business logic
  middlewares/isAuth.js    JWT cookie authentication
  middlewares/multer.js    multipart image upload configuration
  models/                  Mongoose schemas
  routes/                  Express route definitions
  utils/cloudinary.js      Cloudinary image upload
  utils/mail.js            Gmail/Nodemailer email sending
  utils/token.js           JWT creation
  public/                  Temporary uploaded files

frontend/
  firebase.js              Firebase client initialization
  src/
    App.jsx                Routes and shared Socket.IO connection
    category.js            Category names and images
    components/            Role dashboards and reusable UI
    hooks/                 API-fetching and browser-location hooks
    pages/                 Application screens
    redux/                 Redux store, slices, and actions
```

## 4. Running the Project

### Backend

```powershell
cd E:\zwiggy\backend
npm install
npm run dev
```

The backend script starts `nodemon index.js`.

The server uses `PORT` from the environment, or port `5000` if `PORT` is not set.

### Frontend

```powershell
cd E:\zwiggy\frontend
npm install
npm run dev
```

Vite normally starts the frontend on `http://localhost:5173`.

### Important URL settings

The frontend currently uses a hardcoded server URL in `frontend/src/App.jsx`:

```js
export const serverUrl = "http://localhost:8000"
```

The backend allows `http://localhost:5173` and `http://localhost:5174` for CORS. It defaults to port `5000`, so the frontend and backend ports must match your environment. If the backend runs on `5000`, change `serverUrl` to `http://localhost:5000` or set a matching environment-based URL consistently.

Both frontend and backend must also use matching host URLs when deployed.

## 5. Environment Variables

### Backend variables

Create `backend/.env` and configure:

| Variable | Purpose |
|---|---|
| `PORT` | Optional Express port; defaults to `5000` |
| `MONGODB_URL` | MongoDB connection string |
| `JWT_SECRET` | Signs and verifies JWT authentication tokens |
| `EMAIL` | Gmail account used by Nodemailer |
| `PASS` | Gmail app password or account password supported by the mail setup |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `RAZORPAY_KEY_ID` | Razorpay key used to create payment orders |
| `RAZORPAY_KEY_SECRET` | Razorpay secret used to verify payments |

Do not commit real values in `.env`.

### Frontend variables

Create `frontend/.env` and configure:

| Variable | Purpose |
|---|---|
| `VITE_FIREBASE_APIKEY` | Firebase web API key |
| `VITE_GEOAPIKEY` | Geoapify reverse-geocoding and address-search API key |
| `VITE_RAZORPAY_KEY_ID` | Public Razorpay checkout key |

The other Firebase project settings in `frontend/firebase.js` are currently stored directly in source code.

Vite exposes variables beginning with `VITE_` to browser code. Never put private Razorpay secrets or database credentials in frontend environment variables.

## 6. Authentication

### Authentication mechanism

- Passwords are hashed with bcrypt using 10 rounds.
- Successful sign-up, sign-in, or Google authentication creates a JWT with a 7-day expiry.
- The JWT is returned as an HTTP-only cookie named `token`.
- Frontend Axios requests use `withCredentials: true`.
- Protected routes use `middlewares/isAuth.js`, which reads `req.cookies.token`, verifies it, and adds `req.userId`.
- Sign-out clears the cookie.

### Password reset flow

1. Send an email address to `/api/auth/send-otp`.
2. The backend generates a random four-digit OTP.
3. The OTP expires after five minutes.
4. Verify the OTP with `/api/auth/verify-otp`.
5. Reset the password with `/api/auth/reset-password`.

Nodemailer sends password-reset OTPs through Gmail.

### Google authentication

Firebase Google sign-in runs in `SignIn.jsx` and `SignUp.jsx`. Firebase provides the user's name and email, and Zwiggy sends those details to `/api/auth/google-auth`. The backend creates a user only if the email does not already exist.

## 7. MongoDB Models

### User

Fields:

- `fullName`
- `email`, unique
- `password`
- `mobile`
- `role`: `user`, `owner`, or `deliveryBoy`
- `resetOtp`
- `isOtpVerified`
- `otpExpires`
- `socketId`
- `isOnline`
- `location`: GeoJSON point with `[longitude, latitude]`
- timestamps

The location field has a `2dsphere` index for nearby delivery-boy queries.

### Shop

- `name`
- `image`
- `owner` reference to `User`
- `city`
- `state`
- `address`
- `items` references to `Item`
- timestamps

One owner is expected to manage one shop, because the backend looks up a shop using `{ owner: req.userId }`.

### Item

- `name`
- `image`
- `shop` reference to `Shop`
- `category`
- `price`
- `foodType`: `veg` or `non veg`
- `rating.average`
- `rating.count`
- timestamps

Supported categories:

- Snacks
- Main Course
- Desserts
- Pizza
- Burgers
- Sandwiches
- South Indian
- North Indian
- Chinese
- Fast Food
- Others

### Order

- `user`
- `paymentMethod`: `cod` or `online`
- `deliveryAddress`: text, latitude, longitude
- `totalAmount`
- `shopOrders`
- `payment`
- `razorpayOrderId`
- `razorpayPaymentId`
- timestamps

### Shop order

Each top-level order can contain separate shop orders:

- `shop`
- `owner`
- `subtotal`
- `shopOrderItems`
- `status`: `pending`, `preparing`, `out of delivery`, or `delivered`
- `assignment`
- `assignedDeliveryBoy`
- `deliveryOtp`
- `otpExpires`
- `deliveredAt`

### Delivery assignment

- `order`
- `shop`
- `shopOrderId`
- `brodcastedTo`
- `assignedTo`
- `status`: `brodcasted`, `assigned`, or `completed`
- `acceptedAt`
- timestamps

## 8. REST API Endpoints

The API base is `/api`.

All endpoints except authentication start by being routed through Express. Protected endpoints require the `token` cookie.

### Auth endpoints

| Method | Endpoint | Protected | Purpose |
|---|---|---:|---|
| POST | `/api/auth/signup` | No | Create an account |
| POST | `/api/auth/signin` | No | Sign in |
| GET | `/api/auth/signout` | No | Clear authentication cookie |
| POST | `/api/auth/send-otp` | No | Send password-reset OTP |
| POST | `/api/auth/verify-otp` | No | Verify password-reset OTP |
| POST | `/api/auth/reset-password` | No | Set a new password |
| POST | `/api/auth/google-auth` | No | Create or retrieve a Firebase Google-auth user |

### User endpoints

| Method | Endpoint | Protected | Purpose |
|---|---|---:|---|
| GET | `/api/user/current` | Yes | Return the current authenticated user |
| POST | `/api/user/update-location` | Yes | Store `{ lat, lon }` as a GeoJSON location |

### Shop endpoints

| Method | Endpoint | Protected | Purpose |
|---|---|---:|---|
| POST | `/api/shop/create-edit` | Yes | Create or update the owner's shop |
| GET | `/api/shop/get-my` | Yes | Return the owner's shop |
| GET | `/api/shop/get-by-city/:city` | Yes | Return shops in a city |

`create-edit` accepts `multipart/form-data` with `name`, `city`, `state`, `address`, and optional `image`.

### Item endpoints

| Method | Endpoint | Protected | Purpose |
|---|---|---:|---|
| POST | `/api/item/add-item` | Yes | Add an item to the owner's shop |
| POST | `/api/item/edit-item/:itemId` | Yes | Edit an item |
| GET | `/api/item/get-by-id/:itemId` | Yes | Get one item |
| GET | `/api/item/delete/:itemId` | Yes | Delete an item |
| GET | `/api/item/get-by-city/:city` | Yes | Get items from shops in a city |
| GET | `/api/item/get-by-shop/:shopId` | Yes | Get shop and its items |
| GET | `/api/item/search-items?query=&city=` | Yes | Search item names/categories in a city |
| POST | `/api/item/rating` | Yes | Add an item rating from 1 to 5 |

Image create/edit endpoints accept `multipart/form-data` with one field named `image`.

### Order endpoints

| Method | Endpoint | Protected | Purpose |
|---|---|---:|---|
| POST | `/api/order/place-order` | Yes | Place COD or create an online payment order |
| POST | `/api/order/verify-payment` | Yes | Verify captured Razorpay payment |
| GET | `/api/order/my-orders` | Yes | Get customer or owner orders |
| GET | `/api/order/get-assignments` | Yes | Get broadcast assignments for a delivery boy |
| GET | `/api/order/get-current-order` | Yes | Get the delivery boy's accepted order |
| POST | `/api/order/send-delivery-otp` | Yes | Email an OTP to the customer |
| POST | `/api/order/verify-delivery-otp` | Yes | Mark the shop order as delivered |
| POST | `/api/order/update-status/:orderId/:shopId` | Yes | Owner updates a shop order status |
| GET | `/api/order/accept-order/:assignmentId` | Yes | Delivery boy accepts an assignment |
| GET | `/api/order/get-order-by-id/:orderId` | Yes | Get full order details |
| GET | `/api/order/get-today-deliveries` | Yes | Get hourly today's delivered count |

## 9. Frontend Routes

| Route | Access | Purpose |
|---|---|---|
| `/signup` | Unauthenticated | Create account |
| `/signin` | Unauthenticated | Sign in |
| `/forgot-password` | Unauthenticated | Reset password |
| `/` | Authenticated | Role-specific dashboard |
| `/create-edit-shop` | Authenticated | Create or edit shop |
| `/add-item` | Authenticated | Add item |
| `/edit-item/:itemId` | Authenticated | Edit item |
| `/cart` | Authenticated | Review cart |
| `/checkout` | Authenticated | Address and payment |
| `/order-placed` | Authenticated | Confirmation |
| `/my-orders` | Authenticated | Order history |
| `/track-order/:orderId` | Authenticated | Track order |
| `/shop/:shopId` | Authenticated | Browse a shop |

The application redirects unauthenticated users to `/signin`.

## 10. Redux State

### User slice

Stores:

- `userData`
- `currentCity`, `currentState`, `currentAddress`
- `shopInMyCity`
- `itemsInMyCity`
- `cartItems`
- `totalAmount`
- `myOrders`
- `searchItems`
- `socket`

Cart actions support:

- `addToCart`
- `updateQuantity`
- `removeCartItem`
- `setTotalAmount`
- `setMyOrders`
- `addMyOrder`
- `updateRealtimeOrderStatus`

The cart is currently held in Redux memory and is not persisted to MongoDB or browser storage.

### Owner slice

Stores `myShopData`.

### Map slice

Stores:

- `location: { lat, lon }`
- `address`

## 11. External APIs and Services

### Geoapify

Used for:

- Reverse geocoding the user's current coordinates
- Converting a typed address to coordinates
- Converting a dragged map marker to a readable address

Example reverse-geocoding URL:

```text
https://api.geoapify.com/v1/geocode/reverse?lat=<lat>&lon=<lon>&format=json&apiKey=<VITE_GEOAPIKEY>
```

Browser Geolocation API provides latitude and longitude.

### OpenStreetMap Leaflet tiles

The checkout and tracking maps use Leaflet with OpenStreetMap tile URLs.

### Firebase Authentication

Used for Google sign-in only.

### Cloudinary

Used to upload shop and food images. Multer saves a temporary file in `backend/public`, Cloudinary receives it, and the local temporary file is deleted after upload.

### Gmail with Nodemailer

Used for two email flows:

- Password-reset OTP
- Delivery verification OTP

### Razorpay

Online payment flow:

1. Checkout sends cart, address, payment method, and total amount to `place-order`.
2. Backend creates a Razorpay order and stores a Zwiggy order.
3. Frontend opens Razorpay Checkout using `window.Razorpay`.
4. Razorpay returns a `razorpay_payment_id`.
5. Frontend sends the payment ID and Zwiggy order ID to `verify-payment`.
6. Backend fetches the payment from Razorpay and confirms its status is `captured`.
7. The Zwiggy order is marked as paid and sent to the shop owner.

### Socket.IO

The frontend creates one shared socket connection from `App.jsx`.

#### Socket client events emitted

| Event | Payload | Purpose |
|---|---|---|
| `identity` | `{ userId }` | Store socket ID and mark a user online |
| `updateLocation` | `{ latitude, longitude, userId }` | Update and broadcast delivery-boy location |

#### Socket server events emitted

| Event | Payload | Purpose |
|---|---|---|
| `newOrder` | Order and affected shop order | Notify an owner of a new order |
| `newAssignment` | Assignment details | Notify nearby delivery boys |
| `update-status` | Order, shop, status | Notify the customer of status changes |
| `updateDeliveryLocation` | Delivery boy ID and coordinates | Broadcast live delivery-boy location |

When a delivery boy disconnects, the backend clears `socketId` and sets `isOnline` to `false`.

## 12. Main Order and Delivery Flow

### Customer order

1. Shops and items are loaded according to the customer's current city.
2. Items are added to the Redux cart.
3. Checkout uses Geoapify and Leaflet to select a delivery address.
4. The frontend places an order through `/api/order/place-order`.
5. The backend groups cart items by shop.
6. One top-level order contains one or more shop orders.
7. COD orders are created immediately.
8. Online orders are created after Razorpay order creation and later marked paid after payment verification.
9. Owners receive a `newOrder` socket event.

### Owner status flow

1. Owner receives the order.
2. Owner changes status to `pending`, `preparing`, or `out of delivery`.
3. Status changes are sent by Socket.IO to the customer.

### Delivery assignment flow

1. Owner sets a shop order to `out of delivery`.
2. Backend performs a MongoDB `$near` query on delivery-boy locations.
3. The search radius is `5000` meters.
4. Delivery boys already assigned to another active order are excluded.
5. A `DeliveryAssignment` is broadcast to the available candidates.
6. Candidates receive `newAssignment` in real time.
7. A candidate accepts the assignment.
8. The assignment becomes `assigned`.
9. The shop order stores the assigned delivery boy.
10. The delivery boy shares live location using browser geolocation and Socket.IO.
11. The delivery boy sends a delivery OTP to the customer's email.
12. The OTP is valid for five minutes.
13. After successful OTP verification, the shop order becomes `delivered` and the assignment is deleted.
14. Today's delivery data is grouped by delivery hour and used for the earnings chart.

## 13. Frontend Data Hooks

| Hook | Purpose |
|---|---|
| `useGetCurrentUser` | Loads `/api/user/current` |
| `useGetCity` | Gets browser location and Geoapify city/address |
| `useGetMyShop` | Loads owner shop data |
| `useGetShopByCity` | Loads shops in current city |
| `useGetItemsByCity` | Loads city items |
| `useGetMyOrders` | Loads customer or owner orders |
| `useUpdateLocation` | Watches browser location and updates backend location |

Most hooks run from `App.jsx`, so API state is refreshed during application startup or when relevant Redux state changes.

## 14. Role-Specific UI

### User dashboard

- Category filtering
- Horizontal category and shop lists
- Search results
- Suggested items
- Cart and order pages
- Order tracking

### Owner dashboard

- Create or edit shop
- Add, edit, and delete items
- View orders
- Update order status
- Trigger nearby delivery-boy assignment

### Delivery-boy dashboard

- Available assignments
- Accept assignment
- Live location sharing
- Current delivery details
- Map with delivery-boy and customer positions
- Send and verify OTP
- Today's deliveries chart
- Earnings calculation: the frontend currently assumes ₹50 per delivered shop order

## 15. Development and Build Commands

### Backend

```powershell
cd E:\zwiggy\backend
npm run dev
```

### Frontend

```powershell
cd E:\zwiggy\frontend
npm run dev
npm run build
npm run lint
npm run preview
```

## 16. Security and Configuration Notes

- Never commit real API keys, database credentials, JWT secrets, mail passwords, or Razorpay secrets.
- The JWT cookie is HTTP-only and lasts seven days.
- Frontend-only API keys are public by nature and must have provider restrictions where available.
- The backend currently sets `secure: false` on the authentication cookie, so HTTPS deployment will require setting `secure: true` and a suitable cookie configuration.
- CORS only allows the exact origins `http://localhost:5173` and `http://localhost:5174`.
- Razorpay signature verification is not currently implemented. Payment verification fetches the payment status, but for stronger production security it should also verify Razorpay's signed response data.
- OTP values are stored in the database and are plain text.
- Some API methods use GET for operations that change data, such as item deletion and order acceptance. A stricter REST design should use DELETE and POST/PATCH methods.
- Add server-side authorization checks for owner and delivery-boy actions; authentication currently verifies identity but individual role permissions should be consistently enforced.

## 17. Known Configuration Detail

The project name `Vingo` appears in some UI and comments, while the application folder and branding use `Zwiggy`. The Razorpay checkout description also currently says `Vingo`, and the HTML title is still `Vite + React`. These can be updated for consistent branding.
