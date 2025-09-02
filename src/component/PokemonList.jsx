import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  useInfiniteQuery,
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  fetchPokemonList,
  fetchMultipleDetails,
  fetchTypeList,
} from "../api";

const FAVORITES_KEY = "pkmn_favs";
function getFavs() {
  try {
    return JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
  } catch {
    return [];
  }
}

export default function PokemonList() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [pageMode, setPageMode] = useState(false);
  const observerElem = useRef(null);

  // ✅ Types Query
  const { data: typesData } = useQuery({
    queryKey: ["types"],
    queryFn: fetchTypeList,
    staleTime: 1000 * 60 * 60,
  });
  const types =
    typesData?.results
      ?.map((t) => t.name)
      .filter((n) => n !== "shadow" && n !== "unknown") || [];

  // ✅ Infinite Query
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status,
    error,
    isLoading,
  } = useInfiniteQuery({
    queryKey: ["pokemons", selectedType],
    queryFn: async ({
      pageParam = `https://pokeapi.co/api/v2/pokemon?limit=20&offset=0`,
    }) => {
      const list = await fetchPokemonList({ pageParam });
      if (selectedType !== "all") {
        const typeRes = await fetch(
          `https://pokeapi.co/api/v2/type/${selectedType}`
        );
        if (!typeRes.ok) throw new Error("Failed to fetch type list");
        const typeData = await typeRes.json();
        const limited = typeData.pokemon.slice(0, 50).map((p) => p.pokemon);
        const details = await fetchMultipleDetails(limited);
        return { results: limited, next: null, details };
      } else {
        const details = await fetchMultipleDetails(list.results);
        return { results: list.results, next: list.next, details };
      }
    },
    getNextPageParam: (lastPage) => lastPage.next || undefined,
    keepPreviousData: true,
    staleTime: 1000 * 60 * 2,
  });

  const allPokemons = data ? data.pages.flatMap((p) => p.details || []) : [];

  const filtered = allPokemons.filter((p) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return p.name.toLowerCase().includes(q) || p.id.toString() === q;
  });

  // Infinite Scroll
  useEffect(() => {
    if (!observerElem.current) return;
    const el = observerElem.current;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: "200px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [fetchNextPage, hasNextPage]);

  // Favorites
  const favMutation = useMutation({
    mutationFn: (newFavs) => {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavs));
      return newFavs;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });

  function toggleFavorite(poke) {
    const curr = getFavs();
    const exists = curr.find((x) => x.id === poke.id);
    let updated;
    if (exists) updated = curr.filter((x) => x.id !== poke.id);
    else
      updated = [
        ...curr,
        { id: poke.id, name: poke.name, sprites: poke.sprites },
      ];
    favMutation.mutate(updated);
  }

  // Skeleton Loader
  if (isLoading) {
    return (
      <div className="grid">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="card skeleton" />
        ))}
      </div>
    );
  }

  if (status === "error") {
    return (
      <div style={{ textAlign: "center", marginTop: 40 }}>
        <p style={{ color: "red" }}>⚠️ Error: {error.message}</p>
        <button className="btn" onClick={() => queryClient.invalidateQueries()}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Controls */}
      <div className="controls">
        <input
          className="search"
          placeholder="Search name or ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="select"
          value={selectedType}
          onChange={(e) => {
            setSelectedType(e.target.value);
            queryClient.removeQueries({ queryKey: ["pokemons"] });
          }}
        >
          <option value="all">All Types</option>
          {types.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <button className="btn" onClick={() => setPageMode((s) => !s)}>
          {pageMode ? "Infinite Scroll Mode" : "Pagination Mode"}
        </button>
      </div>

      {/* Grid */}
      <div className="grid">
        {filtered.map((p) => (
          <div key={p.id} className="card">
            <div className="card-header">
              <span className="poke-id">#{p.id}</span>
              <div>
                <button className="btn small" onClick={() => toggleFavorite(p)}>
                  {getFavs().some((x) => x.id === p.id) ? "★" : "☆"}
                </button>
                <Link to={`/pokemon/${p.name}`} className="btn small">
                  View
                </Link>
              </div>
            </div>

            <img
              className="art"
              src={
                p.sprites.other?.["official-artwork"]?.front_default ||
                p.sprites.front_default
              }
              alt={p.name}
              loading="lazy"
            />
            <h3 className="poke-name">{p.name}</h3>

            {/* Pokemon Types */}
            <div>
              {p.types?.map((t) => (
                <span key={t.type.name} className={`type-badge type-${t.type.name}`}>
                  {t.type.name}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div ref={observerElem} style={{ height: 20 }} />

      {/* Load More */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 12,
          marginTop: 14,
        }}
      >
        {isFetchingNextPage ? (
          <button className="btn">Loading...</button>
        ) : hasNextPage ? (
          <button className="btn" onClick={() => fetchNextPage()}>
            Load More
          </button>
        ) : (
          <button className="btn" disabled>
            No more
          </button>
        )}
      </div>

      {pageMode && <PaginationDemo />}
    </div>
  );
}

// Pagination Demo stays same
function PaginationDemo() {
  const [page, setPage] = useState(0);
  const { data, isLoading, error } = useQuery({
    queryKey: ["pagePokemons", page],
    queryFn: async () => {
      const res = await fetch(
        `https://pokeapi.co/api/v2/pokemon?limit=20&offset=${page * 20}`
      );
      if (!res.ok) throw new Error("Page error");
      return res.json();
    },
    keepPreviousData: true,
  });

  return (
    <div style={{ marginTop: 18 }}>
      <h4>Pagination Demo</h4>
      {isLoading ? (
        <p>loading page...</p>
      ) : error ? (
        <p>Error: {error.message}</p>
      ) : (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {data.results.map((r) => (
            <div key={r.name} style={{ padding: 8, border: "1px solid #eee" }}>
              {r.name}
            </div>
          ))}
        </div>
      )}
      <div style={{ marginTop: 8 }}>
        <button
          className="btn"
          onClick={() => setPage((p) => Math.max(0, p - 1))}
          disabled={page === 0}
        >
          Prev
        </button>
        <span style={{ margin: "0 8px" }}>Page {page + 1}</span>
        <button className="btn" onClick={() => setPage((p) => p + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}
