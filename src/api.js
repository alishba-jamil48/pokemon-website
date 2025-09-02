const BASE = "https://pokeapi.co/api/v2";

export async function fetchPokemonList({ pageParam = `${BASE}/pokemon?limit=20&offset=0` }) {
  // pageParam will be url string for infinite scroll
  const res = await fetch(pageParam);
  if (!res.ok) throw new Error("Failed to fetch list");
  const data = await res.json();
  // data.results contains name+url
  // return both list and next url
  return {
    results: data.results,
    next: data.next, // url or null
  };
}

export async function fetchPokemonDetailByUrl(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch detail");
  return res.json();
}

export async function fetchPokemonByName(name) {
  const res = await fetch(`${BASE}/pokemon/${name}`);
  if (!res.ok) throw new Error("Pokémon not found");
  return res.json();
}

export async function fetchPokemonsByPage(page = 0, limit = 20) {
  const offset = page * limit;
  const res = await fetch(`${BASE}/pokemon?limit=${limit}&offset=${offset}`);
  if (!res.ok) throw new Error("Failed to fetch page");
  return res.json(); // includes results, count, next, previous
}

export async function fetchTypeList() {
  const res = await fetch(`${BASE}/type`);
  if (!res.ok) throw new Error("Failed to fetch types");
  return res.json();
}

// helper to fetch multiple details given array of result {name,url}
export async function fetchMultipleDetails(results) {
  const details = await Promise.all(
    results.map(async (r) => {
      const res = await fetch(r.url);
      return res.json();
    })
  );
  return details;
}
