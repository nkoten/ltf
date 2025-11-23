
// --------------------------------------------------------------
// FUNÇÃO PARA BUSCAR VÁRIOS CONCURSOS DA LOTOFÁCIL
// --------------------------------------------------------------
export async function fetchLotofacilResults(limit = 300) {
  const base = "https://servicebus2.caixa.gov.br/portaldeloterias/api/lotofacil";
  const results = [];

  // pega o último concurso
  const last = await fetch(base).then(r => r.json());
  results.push(last);

  let concurso = last.numeroConcurso - 1;

  while (results.length < limit && concurso > 0) {
    const data = await fetch(`${base}/${concurso}`).then(r => r.json());
    results.push(data);
    concurso--;
  }

  return results;
}

// --------------------------------------------------------------
// EXTRAI ESTATÍSTICAS DAS DEZENAS
// --------------------------------------------------------------
export function analyzeStatistics(results) {
  const freq = new Array(25).fill(0);
  const atraso = new Array(25).fill(0);
  const lastSeen = new Array(25).fill(null);
  let index = 0;

  for (const r of results) {
    const dezenas = r.listaDezenas.map(n => parseInt(n));

    for (let i = 1; i <= 25; i++) {
      if (dezenas.includes(i)) {
        freq[i - 1]++;
        lastSeen[i - 1] = index;
      }
    }
    index++;
  }

  // atraso = quantos concursos desde a última ocorrência
  atraso.forEach((_, i) => {
    atraso[i] = lastSeen[i] === null ? 999 : lastSeen[i];
  });

  return { freq, atraso };
}

// --------------------------------------------------------------
// GERA COMBINAÇÃO PROVÁVEL
// --------------------------------------------------------------
function generateGameWeighted(freq, atraso) {
  const score = freq.map((f, i) => f * 2 + atraso[i] * 0.7);

  const numbers = [...Array(25).keys()].map(i => ({
    n: i + 1,
    score: score[i]
  }));

  numbers.sort((a, b) => b.score - a.score);

  const selected = numbers.slice(0, 18); // pega 18 melhores

  while (selected.length > 15) {
    selected.splice(Math.floor(Math.random() * selected.length), 1);
  }

  return selected.map(s => s.n).sort((a, b) => a - b);
}

// --------------------------------------------------------------
// GERA 100 JOGOS PROVÁVEIS
// --------------------------------------------------------------
export function generateProbableGames(freq, atraso, count = 100) {
  const games = [];

  for (let i = 0; i < count; i++) {
    games.push(generateGameWeighted(freq, atraso));
  }

  return games;
}

