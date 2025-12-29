import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions, auth } from '../firebase';

const Checkout = () => {
    const { productId } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [paymentMode, setPaymentMode] = useState('COR'); // COR or ONLINE

    useEffect(() => {
        const fetchProduct = async () => {
            if (!productId) return;
            const docRef = doc(db, "products", productId);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                setProduct({ id: docSnap.id, ...docSnap.data() });
            }
            setLoading(false);
        };
        fetchProduct();
    }, [productId]);

    const handlePayment = async () => {
        if (!auth.currentUser) return alert("Login required");

        setProcessing(true);
        const createOrder = httpsCallable(functions, 'createOrder');

        try {
            const result = await createOrder({ productId: product.id, paymentMode });
            const { orderId, razorpayOrderId, amount, currency } = result.data;

            if (paymentMode === 'COR') {
                navigate('/success', { state: { orderId, paymentMode: 'COR' } });
            } else {
                // Handle Razorpay
                const options = {
                    key: "TEST_KEY_ID_PLACEHOLDER", // TODO: Replace with env var or fetch from server config if secure
                    amount: amount,
                    currency: currency,
                    name: "College Kart",
                    description: `Payment for ${product.title}`,
                    order_id: razorpayOrderId,
                    handler: async function (response) {
                        try {
                            const verifyPayment = httpsCallable(functions, 'verifyPayment');
                            await verifyPayment({
                                orderId,
                                razorpayPaymentId: response.razorpay_payment_id,
                                razorpayOrderId: response.razorpay_order_id,
                                razorpaySignature: response.razorpay_signature
                            });
                            navigate('/success', { state: { orderId, paymentMode: 'ONLINE', transactionId: response.razorpay_payment_id } });
                        } catch (err) {
                            console.error("Verification failed", err);
                            alert("Payment verification failed. Please contact support.");
                        }
                    },
                    prefill: {
                        name: auth.currentUser.displayName,
                        email: auth.currentUser.email,
                    },
                    theme: {
                        color: "#4f46e5"
                    }
                };

                const rzp1 = new window.Razorpay(options);
                rzp1.on('payment.failed', function (response) {
                    alert(response.error.description);
                });
                rzp1.open();
            }

        } catch (error) {
            console.error("Order creation failed", error);
            alert(error.message);
        } finally {
            setProcessing(false);
        }
    };

    if (loading) return <div className="text-center mt-4">Loading...</div>;
    if (!product) return <div className="text-center mt-4">Product not found</div>;

    return (
        <div className="container checkout-page">
            <h1 className="mb-4">Checkout</h1>

            <div className="card mb-4">
                <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Order Summary</h2>
                <div className="flex-between">
                    <span>{product.title}</span>
                    <span>₹{product.price}</span>
                </div>
                <hr style={{ borderColor: 'var(--border)', margin: '1rem 0' }} />
                <div className="flex-between" style={{ fontWeight: 'bold' }}>
                    <span>Total</span>
                    <span>₹{product.price}</span>
                </div>
            </div>

            <div className="card">
                <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Select Payment Method</h2>

                <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', padding: '0.5rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
                        <input
                            type="radio"
                            name="paymentAnd"
                            value="COR"
                            checked={paymentMode === 'COR'}
                            onChange={(e) => setPaymentMode(e.target.value)}
                        />
                        <div>
                            <div style={{ fontWeight: '500' }}>Cash on Receive (COR)</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Pay cash when you meet the seller.</div>
                        </div>
                    </label>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', padding: '0.5rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
                        <input
                            type="radio"
                            name="paymentAnd"
                            value="ONLINE"
                            checked={paymentMode === 'ONLINE'}
                            onChange={(e) => setPaymentMode(e.target.value)}
                        />
                        <div>
                            <div style={{ fontWeight: '500' }}>Online Payment</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>UPI, Google Pay, Card via Razorpay.</div>
                        </div>
                    </label>
                </div>

                <button
                    className="btn btn-primary btn-block"
                    onClick={handlePayment}
                    disabled={processing}
                >
                    {processing ? 'Processing...' : `Pay ₹${product.price}`}
                </button>
            </div>
        </div>
    );
};

export default Checkout;
