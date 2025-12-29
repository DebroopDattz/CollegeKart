import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import ProductCard from '../components/ProductCard';

const Home = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const q = query(collection(db, "products"), where("status", "==", "AVAILABLE"));
                const querySnapshot = await getDocs(q);
                const productsData = querySnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                setProducts(productsData);
            } catch (error) {
                console.error("Error fetching products:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    if (loading) return <div className="text-center mt-4">Loading products...</div>;

    return (
        <div className="container main-content">
            <h1 className="mb-4">Campus Marketplace</h1>
            {products.length === 0 ? (
                <div className="text-center">
                    <p>No products found.</p>
                    {/* Tip for the user to seed data */}
                    <p className="text-muted">Tip: Ensure you have populated Firestore with products.</p>
                </div>
            ) : (
                <div className="grid-products">
                    {products.map(product => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Home;
