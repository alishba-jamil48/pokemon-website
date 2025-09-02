import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchPokemonByName } from "../api";

// Color map for types
const typeColors = {
  fire: "#f08030",
  water: "#6890f0",
  grass: "#78c850",
  electric: "#f8d030",
  ice: "#98d8d8",
  fighting: "#c03028",
  poison: "#a040a0",
  ground: "#e0c068",
  flying: "#a890f0",
  psychic: "#f85888",
  bug: "#a8b820",
  rock: "#b8a038",
  ghost: "#705898",
  dragon: "#7038f8",
  dark: "#705848",
  steel: "#b8b8d0",
  fairy: "#ee99ac",
  normal: "#a8a878",
};

export default function PokemonPage() {
  const { name } = useParams();
  const [activeTab, setActiveTab] = useState("details");
  const [showAllMoves, setShowAllMoves] = useState(false);

  const { data: p, isLoading, error } = useQuery({
    queryKey: ["pokemon", name],
    queryFn: () => fetchPokemonByName(name),
    retry: 1,
  });

  if (isLoading)
    return (
      <p style={{ textAlign: "center", marginTop: "2rem" }}>
        ⏳ Loading Pokémon...
      </p>
    );

  if (error)
    return (
      <p style={{ textAlign: "center", marginTop: "2rem", color: "red" }}>
        ❌ Error: {error.message}
      </p>
    );

  const primaryType = p.types[0]?.type.name;
  const gradientBg = typeColors[primaryType]
    ? `linear-gradient(135deg, ${typeColors[primaryType]}33, ${typeColors[primaryType]}99)`
    : "#f0f0f0";

  return (
    <div
      className="modal-like"
      style={{
        maxWidth: 900,
        margin: "auto",
        padding: 24,
        borderRadius: 20,
        background: gradientBg,
        boxShadow: "0 12px 40px rgba(0,0,0,0.2)",
      }}
    >
      <Link to="/" className="btn" style={{ marginBottom: 16 }}>
        ← Back
      </Link>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 24,
          alignItems: "flex-start",
        }}
      >
        {/* Pokemon Image */}
        <img
          src={
            p.sprites.other?.["official-artwork"]?.front_default ||
            p.sprites.front_default
          }
          alt={p.name}
          style={{
            width: 240,
            height: 240,
            objectFit: "contain",
            borderRadius: 16,
            background: "rgba(255,255,255,0.6)",
            boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
          }}
        />

        {/* Details */}
        <div style={{ flex: 1 }}>
          <h2
            style={{
              textTransform: "capitalize",
              fontSize: "2rem",
              marginBottom: 8,
            }}
          >
            {p.name} <span style={{ color: "#555" }}>#{p.id}</span>
          </h2>

          {/* Types */}
          <div style={{ marginBottom: 12 }}>
            {p.types.map((t) => (
              <span
                key={t.type.name}
                style={{
                  background: typeColors[t.type.name] || "#ccc",
                  color: "#fff",
                  padding: "5px 12px",
                  borderRadius: 14,
                  marginRight: 8,
                  fontSize: "0.95rem",
                  fontWeight: "600",
                }}
              >
                {t.type.name}
              </span>
            ))}
          </div>

          {/* Tabs */}
          <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
            {["details", "stats", "moves"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: "6px 14px",
                  border: "none",
                  borderBottom:
                    activeTab === tab ? "3px solid #d62828" : "3px solid transparent",
                  background: "transparent",
                  cursor: "pointer",
                  fontWeight: activeTab === tab ? "700" : "500",
                }}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === "details" && (
            <div>
              <p>
                <strong>Height:</strong> {p.height / 10} m
              </p>
              <p>
                <strong>Weight:</strong> {p.weight / 10} kg
              </p>
              <p>
                <strong>Base Experience:</strong> {p.base_experience}
              </p>
              <p style={{ marginTop: 8 }}>
                <strong>Abilities:</strong>{" "}
                {p.abilities.map((a) => (
                  <span
                    key={a.ability.name}
                    style={{
                      display: "inline-block",
                      padding: "4px 10px",
                      margin: "4px 6px 0 0",
                      background: "rgba(214,40,40,0.1)",
                      borderRadius: 10,
                      fontSize: "0.9rem",
                    }}
                  >
                    {a.ability.name}
                  </span>
                ))}
              </p>
            </div>
          )}

          {activeTab === "stats" && (
            <div>
              {p.stats.map((s) => (
                <div key={s.stat.name} style={{ marginBottom: 10 }}>
                  <span style={{ textTransform: "capitalize" }}>{s.stat.name}:</span>
                  <div
                    style={{
                      height: 12,
                      background: "#eee",
                      borderRadius: 8,
                      overflow: "hidden",
                      marginTop: 4,
                    }}
                  >
                    <div
                      style={{
                        width: `${s.base_stat / 2}%`,
                        background: "#d62828",
                        height: "100%",
                        transition: "width 1s ease",
                      }}
                    />
                  </div>
                  <small>{s.base_stat}</small>
                </div>
              ))}
            </div>
          )}

          {activeTab === "moves" && (
            <div>
              <p style={{ marginTop: 6, color: "#444" }}>
                {showAllMoves
                  ? p.moves.map((m) => m.move.name).join(", ")
                  : p.moves.slice(0, 10).map((m) => m.move.name).join(", ")}
                {p.moves.length > 10 && " ..."}
              </p>
              {p.moves.length > 10 && (
                <button
                  onClick={() => setShowAllMoves(!showAllMoves)}
                  style={{
                    marginTop: 6,
                    background: "#d62828",
                    color: "#fff",
                    padding: "6px 12px",
                    borderRadius: 8,
                    cursor: "pointer",
                    border: "none",
                  }}
                >
                  {showAllMoves ? "Show Less" : "Show All Moves"}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
