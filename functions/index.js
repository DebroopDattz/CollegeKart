const functions = require("firebase-functions");
const admin = require("firebase-admin");
const Razorpay = require("razorpay");
const nodemailer = require("nodemailer");
const crypto = require("crypto");

admin.initializeApp();
const db = admin.firestore();

// Initialize Razorpay
// NOTE: Set these using: firebase functions:config:set razorpay.key_id="YOUR_KEY" razorpay.key_secret="YOUR_SECRET"
const razorpay = new Razorpay({
    key_id: functions.config().razorpay?.key_id || "TEST_KEY_ID_PLACEHOLDER",
    key_secret: functions.config().razorpay?.key_secret || "TEST_KEY_SECRET_PLACEHOLDER",
});

// Initialize Nodemailer
// NOTE: Set these using: firebase functions:config:set gmail.email="your@gmail.com" gmail.password="app_password"
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: functions.config().gmail?.email || "test@example.com",
        pass: functions.config().gmail?.password || "password",
    },
});

/**
 * Create Order Cloud Function
 * Handles both COR and Online Payment order creation.
 */
exports.createOrder = functions.https.onCall(async (data, context) => {
    // 1. Verify Authentication
    if (!context.auth) {
        throw new functions.https.HttpsError(
            "unauthenticated",
            "The function must be called while authenticated."
        );
    }

    const { productId, paymentMode } = data;
    const buyerId = context.auth.uid;

    if (!productId || !paymentMode) {
        throw new functions.https.HttpsError("invalid-argument", "Missing required fields.");
    }

    try {
        // 2. Fetch Product & Check Availability
        const productRef = db.collection("products").doc(productId);
        const productDoc = await productRef.get();

        if (!productDoc.exists) {
            throw new functions.https.HttpsError("not-found", "Product not found.");
        }

        const product = productDoc.data();
        if (product.status !== "AVAILABLE") {
            throw new functions.https.HttpsError("failed-precondition", "Product is already sold.");
        }

        if (product.sellerId === buyerId) {
            throw new functions.https.HttpsError("failed-precondition", "You cannot buy your own product.");
        }

        // 3. Prepare Order Data
        const orderData = {
            buyerId: buyerId,
            sellerId: product.sellerId,
            items: [{
                productId: productId,
                title: product.title,
                price: product.price,
            }],
            totalAmount: product.price,
            paymentMode: paymentMode,
            paymentStatus: "PENDING",
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        };

        let response = { orderId: null };

        // 4. Handle Payment Modes
        if (paymentMode === "ONLINE") {
            const options = {
                amount: product.price * 100, // Razorpay expects amount in paisa
                currency: "INR",
                receipt: `receipt_${Date.now()}`,
            };
            const razorpayOrder = await razorpay.orders.create(options);

            orderData.razorpayOrderId = razorpayOrder.id;
            response.razorpayOrderId = razorpayOrder.id;
            response.amount = options.amount;
            response.currency = options.currency;
        }

        // 5. Save Order to Firestore
        const orderRef = await db.collection("orders").add(orderData);
        response.orderId = orderRef.id;

        return response;

    } catch (error) {
        console.error("Error creating order:", error);
        throw new functions.https.HttpsError("internal", error.message);
    }
});

/**
 * Verify Payment Method
 * Verifies Razorpay signature and updates order status.
 */
exports.verifyPayment = functions.https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError("unauthenticated", "User must be logged in.");
    }

    const { orderId, razorpayPaymentId, razorpayOrderId, razorpaySignature } = data;

    if (!orderId || !razorpayPaymentId || !razorpayOrderId || !razorpaySignature) {
        throw new functions.https.HttpsError("invalid-argument", "Missing payment verification details.");
    }

    try {
        // 1. Verify Signature
        const secret = functions.config().razorpay?.key_secret || "TEST_KEY_SECRET_PLACEHOLDER";
        const generatedSignature = crypto
            .createHmac("sha256", secret)
            .update(razorpayOrderId + "|" + razorpayPaymentId)
            .digest("hex");

        if (generatedSignature !== razorpaySignature) {
            throw new functions.https.HttpsError("permission-denied", "Invalid payment signature.");
        }

        // 2. Update Order Status
        const orderRef = db.collection("orders").doc(orderId);
        await orderRef.update({
            paymentStatus: "SUCCESS",
            transactionId: razorpayPaymentId,
            paymentMethod: "ONLINE_VERIFIED"
        });

        // 3. Update Product Status to SOLD
        // Ideally use a Transaction, but keeping it simple for now
        const orderDoc = await orderRef.get();
        const productId = orderDoc.data().items[0].productId;
        await db.collection("products").doc(productId).update({
            status: "SOLD"
        });

        return { success: true };

    } catch (error) {
        console.error("Payment verification failed:", error);
        throw new functions.https.HttpsError("internal", "Payment verification failed.");
    }
});

/**
 * Send Order Email Notification
 * Triggered when a new order is created or updated.
 */
exports.sendOrderEmail = functions.firestore
    .document("orders/{orderId}")
    .onWrite(async (change, context) => {
        const order = change.after.exists ? change.after.data() : null;
        const previousOrder = change.before.exists ? change.before.data() : null;

        if (!order) return null; // Document deleted

        // Check if it's a new order or status change to SUCCESS
        const isNewOrder = !previousOrder;
        const isPaymentSuccess = previousOrder && previousOrder.paymentStatus !== "SUCCESS" && order.paymentStatus === "SUCCESS";

        if (!isNewOrder && !isPaymentSuccess) return null;

        try {
            // Fetch User Details
            const buyerSnapshot = await db.collection("users").doc(order.buyerId).get();
            const sellerSnapshot = await db.collection("users").doc(order.sellerId).get();

            const buyerEmail = buyerSnapshot.data()?.email;
            const sellerEmail = sellerSnapshot.data()?.email;

            if (!buyerEmail || !sellerEmail) {
                console.log("Missing emails for buyer or seller");
                return null;
            }

            const productTitle = order.items[0].title;
            const price = order.totalAmount;

            let subject = "";
            let text = "";

            if (isNewOrder && order.paymentMode === "COR") {
                subject = `Order Placed: ${productTitle}`;
                text = `Order Confirmation!\n\nProduct: ${productTitle}\nPrice: ${price}\nPayment Mode: Cash on Receive (COR)\n\nPlease contact the seller to arrange the exchange.`;
            } else if (isPaymentSuccess) {
                subject = `Payment Successful: ${productTitle}`;
                text = `Payment Received!\n\nProduct: ${productTitle}\nPrice: ${price}\nTransaction ID: ${order.transactionId}\n\nThe order is confirmed.`;
            } else {
                return null;
            }

            const mailOptions = {
                from: '"College Kart" <noreply@collegekart.com>',
                to: [buyerEmail, sellerEmail],
                subject: subject,
                text: text,
            };

            await transporter.sendMail(mailOptions);
            console.log("Email sent successfully to", buyerEmail, sellerEmail);

        } catch (error) {
            console.error("Error sending email:", error);
        }
    });

// Helper to seed data (For development purposes)
exports.seedProducts = functions.https.onRequest(async (req, res) => {
    // Basic security
    if (req.query.secret !== functions.config().admin?.secret) {
        // Only checking if a secret is set, otherwise open (dev mode)
        if (functions.config().admin?.secret) return res.status(403).send("Forbidden");
    }

    const testSellerId = "TEST_SELLER_ID"; // You would use a real UID here

    // Create a dummy user info if needed, but we just want products
    const products = [
        {
            title: "Scientific Calculator CASIO fx-991EX",
            description: "Used for 1 semester, excellent condition.",
            price: 850,
            sellerId: testSellerId,
            imageUrl: "https://via.placeholder.com/300",
            status: "AVAILABLE",
            category: "Stationery"
        },
        {
            title: "Engineering Mechanics by Timoshenko",
            description: "First Year textbook, hard cover.",
            price: 400,
            sellerId: testSellerId,
            imageUrl: "https://via.placeholder.com/300?text=Book",
            status: "AVAILABLE",
            category: "Books"
        }
    ];

    const promises = products.map(p => db.collection("products").add(p));
    await Promise.all(promises);
    res.send("Seeded products!");
});
