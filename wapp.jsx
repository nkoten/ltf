

// wapp.jsx
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { fetchLotofacilResults, analyzeStatistics, generateProbableGames } from "./utils.js";

export default function App() {
  const [loading, setLoading] = useState(true);
  const [games, setGames] = useState([]);

  useEffect(() => {
    (async () => {
      setLoading(true);

      const results = await fetchLotofacilResults(300);
      const { freq, atraso } = analyzeStatistics(results);
      const generated = generateProbableGames(freq, atraso, 100);

      setGames(generated);
      setLoading(false);
    })();
  }, []);

  return (
    <div className="p-6 text-center font-mono">
      <h1 className="text-3xl font-bold mb-4">100 Jogos Mais Prováveis - Lotofácil</h1>

      {loading && (
        <p className="text-xl text-blue-600 animate-pulse">Carregando dados...</p>
      )}

      {!loading && (
        <div className="grid grid-cols-1 gap-4 max-w-xl mx-auto">
          {games.map((g, i) => (
            <div key={i} className="p-3 rounded-xl bg-purple-100 shadow">
              <p className="font-bold">Jogo {i + 1}</p>
              <p className="text-lg">{g.join(" - ")}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const appRoot = document.querySelector( "#app_root" );
if( appRoot ) {
  createRoot( appRoot ).render( <App /> );
} else {
  console.error( "appRoot not found" );
}

