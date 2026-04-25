import { useState } from "react";
import "./App.css";

function App() {
  const [search, setSearch] = useState("phone");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [rateLimited, setRateLimited] = useState(false);

  const fetchMashup = async () => {
    if (!search.trim()) {
      setError("Please enter a search term.");
      setRows([]);
      setHasSearched(true);
      return;
    }

    if (rateLimited) return;

    setLoading(true);
    setError("");
    setHasSearched(true);

    try {
      const response = await fetch(`http://localhost:3001/api/mashup?search=${encodeURIComponent(search)}`);

      if (response.status === 429) {
        setRateLimited(true);
        throw new Error("Rate limit reached. Please wait before trying again.");
      }

      if (!response.ok) {
        throw new Error("Failed to load data from backend.");
      }

      const data = await response.json();
      setRows(data.results || []);
    } catch (err) {
      setRows([]);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>Products and Reviews API Mashup</h1>
      <p className="subtitle">React frontend + Node.js backend + two public APIs</p>

      <div className="searchBox">
        <input
          type="text"
          value={search}
          placeholder="Try phone, laptop, beauty"
          onChange={(e) => setSearch(e.target.value)}
        />
        <button onClick={fetchMashup} disabled={loading || rateLimited}>
          {loading ? "Loading..." : "Search"}
        </button>
        <button onClick={fetchMashup} disabled={loading || rateLimited}>
          Retry
        </button>
      </div>

      {loading && (
        <div className="message">
          <p>Loading data...</p>
        </div>
      )}

      {!loading && error && (
        <div className="message error">
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && hasSearched && rows.length === 0 && (
        <div className="message">
          <p>No results found.</p>
        </div>
      )}

      {!loading && !error && rows.length > 0 && (
        <div className="tableWrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Brand</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Review Count</th>
                <th>Avg Rating</th>
                <th>Availability</th>
                <th>Sample Review</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <tr key={item.id}>
                  <td>{item.title}</td>
                  <td>{item.category}</td>
                  <td>{item.brand}</td>
                  <td>${item.price}</td>
                  <td>{item.stock}</td>
                  <td>{item.api2.reviewCount}</td>
                  <td>{item.api2.avgRating}</td>
                  <td>{item.computed.availabilityStatus}</td>
                  <td>{item.api2.sampleReview}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="explanation">
        <h2>What this app does</h2>
        <ul>
          <li>Fetches products from API 1</li>
          <li>Fetches random comments from API 2 to simulate reviews for products.</li>
          <li>Combines them into one view (table)</li>
          <li>Shows loading, error, empty state, and retry</li>
        </ul>
      </div>
    </div>
  );
}

export default App;
