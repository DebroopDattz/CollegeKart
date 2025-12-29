import React from 'react';
import { Link } from 'react-router-dom';

const ProductCard = ({ product }) => {
    return (
        <div className="card">
            <img src={product.imageUrl} alt={product.title} className="product-img" />
            <div className="mt-4">
                <div className="flex-between">
                    <span className={`badge ${product.status === 'AVAILABLE' ? 'badge-available' : 'badge-sold'}`}>
                        {product.status}
                    </span>
                    <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>₹{product.price}</span>
                </div>
                <h3 style={{ margin: '0.5rem 0', fontSize: '1rem' }}>{product.title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                    {product.description.substring(0, 60)}...
                </p>
                <Link to={`/product/${product.id}`} className="btn btn-primary btn-block">
                    View Details
                </Link>
            </div>
        </div>
    );
};

export default ProductCard;
