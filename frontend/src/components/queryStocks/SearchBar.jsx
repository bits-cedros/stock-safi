function SearchBar({ filterText, inStockOnly, onFilterTextChange, onInStockOnlyChange }) {
    return (
        <form style={{ marginBottom: "15px" }}>
            <input
                type="text"
                placeholder="Buscar productos..."
                value={filterText}
                onChange={(e) => onFilterTextChange(e.target.value)}
                style={{
                    padding: "8px",
                    width: "300px",
                    marginRight: "10px",
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                }}
            />
            <label style={{ fontSize: "14px", display: "inline-flex", alignItems: "center" }}>
                <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => onInStockOnlyChange(e.target.checked)}
                    style={{ marginRight: "5px" }}
                />
                Mostrar solo productos en stock
            </label>
        </form>
    );
}

export default SearchBar;