import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const FAVORITES_KEY = "pkmn_favs";

function loadFavs() {
  try {
    return JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
  } catch {
    return [];
  }
}

export default function Favorites() {
  const [favs, setFavs] = useState([]);
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("name-asc");

  useEffect(() => {
    setFavs(loadFavs());
  }, []);

  const removeFav = (id) => {
    const updated = favs.filter((x) => x.id !== id);
    setFavs(updated);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
  };

  // ✅ Searching + Sorting
  const filtered = favs
    .filter((f) => f.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortOrder === "name-asc") return a.name.localeCompare(b.name);
      if (sortOrder === "name-desc") return b.name.localeCompare(a.name);
      if (sortOrder === "id-asc") return a.id - b.id;
      if (sortOrder === "id-desc") return b.id - a.id;
      return 0;
    });

  if (favs.length === 0)
    return (
      <div style={{ textAlign: "center", marginTop: 40 }}>
        <h3>No favourites yet</h3>
        <p>Add some from the list.</p>
        <Link to="/" className="btn">
          Go Home
        </Link>
      </div>
    );

  return (
    <div>
      <h3>Your Favorites</h3>

      {/* 🔎 Search & Sort Controls */}
      <div style={{ display: "flex", gap: 16, marginBottom: 20 }}>
        <input
          type="text"
          placeholder="Search Pokémon..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            flex: 1,
            padding: "8px 12px",
            borderRadius: 8,
            border: "1px solid #ccc",
          }}
        />
        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          style={{ padding: "8px 12px", borderRadius: 8 }}
        >
          <option value="name-asc">Name ↑</option>
          <option value="name-desc">Name ↓</option>
          <option value="id-asc">ID ↑</option>
          <option value="id-desc">ID ↓</option>
        </select>
      </div>

      {/* 🧩 Pokémon Grid */}
      <div className="grid">
        {filtered.map((f) => (
          <div key={f.id} className="card">
            <img
              className="art"
              src={
                f.sprites.other?.["official-artwork"]?.front_default ||
                f.sprites.front_default
              }
              alt={f.name}
            />
            <h4 style={{ textTransform: "capitalize" }}>
              #{f.id} {f.name}
            </h4>

            {/* Types badges */}
            <div style={{ margin: "6px 0" }}>
              {f.types?.map((t) => (
                <span
                  key={t.type.name}
                  style={{
                    background: "#eee",
                    padding: "2px 6px",
                    marginRight: 4,
                    borderRadius: 6,
                    fontSize: 12,
                    textTransform: "capitalize",
                  }}
                >
                  {t.type.name}
                </span>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                gap: 8,
                justifyContent: "center",
                marginTop: 8,
              }}
            >
              <Link to={`/pokemon/${f.name}`} className="btn small">
                View
              </Link>
              <button
                className="btn small"
                onClick={() => removeFav(f.id)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
