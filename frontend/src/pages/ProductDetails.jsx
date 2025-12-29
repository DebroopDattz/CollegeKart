import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';

const ProductDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProduct = async () => {
            if (!id) return;
            const docRef = doc(db, "products", id);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                setProduct({ id: docSnap.id, ...docSnap.data() });
            } else {
                console.log("No such document!");
            }
            setLoading(false);
        };
        fetchProduct();
    }, [id]);

    const handleBuyNow = () => {
        if (!auth.currentUser) {
            alert("Please login first to buy items.");
            return;
        }
        navigate(`/checkout/${id}`);
    };

    if (loading) return <div className="text-center mt-4">Loading...</div>;
    if (!product) return <div className="text-center mt-4">Product not found.</div>;

    return (
        <div className="container main-content" style={{ maxWidth: '800px' }}>
            <div className="card">
                <img src={product.imageUrl} alt={product.title} style={{ width: '100%', maxHeight: '400px', objectFit: 'contain', backgroundColor: '#f3f4f6', borderRadius: '0.5rem' }} />
                <div className="mt-4">
                    <h1>{product.title}</h1>
                    <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary)' }}>₹{product.price}</p>
                    <div className="mb-4">
                        <span className={`badge ${product.status === 'AVAILABLE' ? 'badge-available' : 'badge-sold'}`}>
                            {product.status}
                        </span>
                        <span style={{ marginLeft: '1rem', color: 'var(--text-muted)' }}>Category: {product.category}</span>
                    </div>
                    <p style={{ lineHeight: '1.6' }}>{product.description}</p>

                    <div className="mt-4">
                        {product.status === 'AVAILABLE' ? (
                            <button className="btn btn-primary btn-block" onClick={handleBuyNow} style={{ padding: '1rem' }}>
                                Buy Now
                            </button>
                        ) : (
                            <button className="btn btn-secondary btn-block" disabled>Sold Out</button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetails;
