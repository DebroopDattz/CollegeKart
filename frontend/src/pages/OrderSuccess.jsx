import React from 'react';
import { useLocation, Link } from 'react-router-dom';

const OrderSuccess = () => {
    const location = useLocation();
    const { orderId, paymentMode, transactionId } = location.state || {};

    if (!orderId) return <div className="text-center mt-4">Invalid Order</div>;

    return (
        <div className="container main-content text-center">
            <div className="card" style={{ maxWidth: '600px', margin: '0 auto', padding: '3rem 2rem' }}>
                <div style={{ fontSize: '4rem', color: 'var(--success)', marginBottom: '1rem' }}>✓</div>
                <h1 className="mb-4">Order Placed Successfully!</h1>
                <p className="mb-4" style={{ color: 'var(--text-muted)' }}>
                    Thank you for your purchase. A confirmation email has been sent to you and the seller.
                </p>

                <div style={{ background: '#f9fafb', padding: '1rem', borderRadius: 'var(--radius-md)', textAlign: 'left', marginBottom: '2rem' }}>
                    <p><strong>Order ID:</strong> {orderId}</p>
                    <p><strong>Payment Mode:</strong> {paymentMode === 'COR' ? 'Cash on Receive' : 'Online Payment'}</p>
                    {transactionId && <p><strong>Transaction ID:</strong> {transactionId}</p>}
                </div>

                <Link to="/" className="btn btn-primary">Continue Shopping</Link>
            </div>
        </div>
    );
};

export default OrderSuccess;
