export default function MenuList({ items, onAdd }) {
  if (!items.length) {
    return <p className="empty-state">No menu items available.</p>;
  }

  return (
    <div className="menu-grid" data-testid="menu-list">
      {items.map((item) => (
        <div className="menu-card" key={item.id} data-testid="menu-item">
          <img src={item.image} alt={item.name} className="menu-card-image" />
          <div className="menu-card-body">
            <h3>{item.name}</h3>
            <p className="menu-card-description">{item.description}</p>
            <div className="menu-card-footer">
              <span className="menu-card-price">₹{item.price}</span>
              <button onClick={() => onAdd(item)} aria-label={`Add ${item.name} to cart`}>
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
