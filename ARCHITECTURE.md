# System Architecture

## Overview
A serverless e-commerce platform built on Firebase.

```mermaid
graph TD
    Client[React Frontend]
    Auth[Firebase Auth]
    FS[Firestore Database]
    CF[Cloud Functions]
    RZP[Razorpay Gateway]
    Mail[Nodemailer/Gmail]

    Client -->|Authenticates| Auth
    Client -->|Reads Products| FS
    Client -->|Create Order/COR| CF
    Client -->|Pay Online| RZP
    Client -->|Verify Payment| CF
    
    CF -->|Writes Order| FS
    CF -->|Validates Payment| RZP
    FS -->|Trigger Email| CF
    CF -->|Send Email| Mail
```

## Firestore Data Model

### `users/{userId}`
- `name`: String
- `email`: String

### `products/{productId}`
- `title`: String
- `price`: Number
- `description`: String
- `imageUrl`: String
- `sellerId`: String (UID)
- `status`: "AVAILABLE" | "SOLD"
- `category`: String

### `orders/{orderId}`
- `buyerId`: String (UID)
- `sellerId`: String (UID)
- `items`: Array
- `totalAmount`: Number
- `paymentMode`: "COR" | "ONLINE"
- `paymentStatus`: "PENDING" | "SUCCESS"
- `transactionId`: String (Optional)
- `createdAt`: Timestamp

## Cloud Functions

| Function Name | Type | Description |
|---|---|---|
| `createOrder` | Callable | Creates an order entry. For Online payments, generates Razorpay Order ID. |
| `verifyPayment` | Callable | Verifies Razorpay signature and updates order status to SUCCESS. |
| `sendOrderEmail` | Firestore Trigger | Listens for new/updated orders and sends email notifications. |

## Security Rules
- **Products**: Public Read. Only Seller can update.
- **Orders**: Authenticated creation. only Buyer/Seller can read. No client-side updates.
