import React, { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { useNavigate } from 'react-router-dom';

const Sell = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        price: '',
        description: '',
        imageUrl: '',
        category: 'Electronics'
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!auth.currentUser) return alert("Must be logged in");

        setLoading(true);
        try {
            await addDoc(collection(db, "products"), {
                ...formData,
                price: parseFloat(formData.price),
                sellerId: auth.currentUser.uid,
                sellerName: auth.currentUser.displayName,
                status: 'AVAILABLE',
                createdAt: serverTimestamp()
            });
            navigate('/');
        } catch (error) {
            console.error("Error adding product: ", error);
            alert("Failed to list item");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            <div className="glass-panel" style={{ padding: '2rem' }}>
                <h1 className="mb-4 text-center">Sell an Item</h1>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="label">Product Title</label>
                        <input className="input" name="title" required placeholder="e.g. Casio fx-991EX" onChange={handleChange} />
                    </div>

                    <div className="grid-products" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                        <div>
                            <label className="label">Price (₹)</label>
                            <input className="input" name="price" type="number" required placeholder="500" onChange={handleChange} />
                        </div>
                        <div>
                            <label className="label">Category</label>
                            <select className="input" name="category" onChange={handleChange}>
                                <option>Electronics</option>
                                <option>Books</option>
                                <option>Stationery</option>
                                <option>Accessories</option>
                                <option>Other</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="label">Description</label>
                        <textarea className="input" name="description" rows="4" required placeholder="Condition, age, features..." onChange={handleChange}></textarea>
                    </div>

                    <div className="form-group">
                        <label className="label">Image URL</label>
                        <input className="input" name="imageUrl" required placeholder="https://..." onChange={handleChange} />
                        <small className="text-muted">Tip: Paste a link from Imgur or Google Photos (direct link)</small>
                    </div>

                    <button className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                        {loading ? 'Listing...' : 'List Item for Sale'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Sell;
