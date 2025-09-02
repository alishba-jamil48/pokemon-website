import React, { useState, useEffect } from "react";
import { Routes, Route, NavLink, Link } from "react-router-dom";
import PokemonList from "./component/PokemonList";
import PokemonPage from "./component/PokemonPage";
import Favorites from "./component/Favorites";
import ErrorBoundary from "./component/ErrorBoundary";

export default function App() {
  const [dark, setDark] = useState(false);

  // persist theme
  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "dark") setDark(true);
  }, []);
  useEffect(() => {
    document.body.className = dark ? "dark" : "";
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <h1 className="title">
          <Link to="/" className="logo-link">
            Pokémon Explorer
          </Link>
        </h1>

        <nav className="nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/favorites"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Favorites
          </NavLink>
        </nav>

        <button
          className="btn small"
          onClick={() => setDark((d) => !d)}
          title="Toggle theme"
        >
          {dark ? "☀️" : "🌙"}
        </button>
      </header>

      {/* Main */}
      <main style={{ padding: 18, minHeight: "80vh" }}>
        <Routes>
          <Route
            path="/"
            element={
              <ErrorBoundary>
                <PokemonList />
              </ErrorBoundary>
            }
          />
          <Route
            path="/pokemon/:name"
            element={
              <ErrorBoundary>
                <PokemonPage />
              </ErrorBoundary>
            }
          />
          <Route
            path="/favorites"
            element={
              <ErrorBoundary>
                <Favorites />
              </ErrorBoundary>
            }
          />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="footer">
        <p>
          Built with ❤️ using{" "}
          <a href="https://pokeapi.co" target="_blank" rel="noreferrer">
            PokéAPI
          </a>
        </p>
      </footer>
    </div>
  );
}
