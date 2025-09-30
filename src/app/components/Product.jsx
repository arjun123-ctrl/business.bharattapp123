import React from 'react';

const Product = ({ index, product, handleProductChange, removeProduct }) => {
  return (
    <div className="product border-2 p-2 mt-2 mb-4 rounded-lg shadow-lg">
      <h3 className='text-2xl mb-2'>Product {index + 1}</h3>
      <div className='flex content-center gap-2'>
      <div className='flex gap-2'>
        <label>Type</label>
        <select
          className='border-2'
          name="type"
          value={product.type}
          onChange={(e) => handleProductChange(index, e)}
          required
        >
          <option value="">Select Type</option>
          <option value="standee1">Standee-1QR</option>
          <option value="standee2">Standee-2QR</option>
          <option value="standee3">Standee-3QR</option>
          <option value="standee4">Standee-4QR</option>
          <option value="standee5">Standee-5QR</option>
          <option value="standee3h">Standee-3Hrzntl</option>
          <option value="standee4h">Standee-4Hrzntl</option>
          <option value="standee5h">Standee-5Hrzntl</option>
          <option value="business">Business Card</option>
          <option value="vcard">VCard</option>
          <option value="vcard2">VCard 2QR</option>
          <option value="other">Other</option>
        </select>
      </div>
      <div className='flex gap-2'>
        <label>Product Name</label>
        <input
        className='border-2'
          type="text"
          name="product_name"
          value={product.product_name}
          onChange={(e) => handleProductChange(index, e)}
          
        />
      </div>
      <div className='flex gap-1'>
        <label>Quantity</label>
        <input
        style={{ width: '100px' }}
        className='border-2'
          type="number"
          name="quantity"
          value={product.quantity}
          onChange={(e) => handleProductChange(index, e)}
          onWheel={(e) => e.target.blur()}
          required
        />
      </div>
      </div>
      <button className='p-2 m-2 bg-red-100' type="button" onClick={() => removeProduct(index)}>Remove Product ❌</button>
    </div>
  );
};

export default Product;
