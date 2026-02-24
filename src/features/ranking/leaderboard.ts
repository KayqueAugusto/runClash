// src/features/ranking/leaderboard.ts

export type LeaderboardUser = {
  id: string;
  name: string;
  avatar?: string | null;
};

export type LeaderboardEntry = {
  user: LeaderboardUser;
  totalPoints: number;
  position: number; // 1 = primeiro
};

type BuildLeaderboardParams = {
  me: {
    id: string;
    name: string;
    avatar?: string | null;
    totalPoints: number;
  };
  botCount?: number; // padrão 25
  seed?: number; // padrão fixo para ranking "estável"
};

/**
 * RNG determinístico simples (LCG) para gerar números previsíveis por seed.
 * Isso garante que o ranking não "mude sozinho" toda vez que abrir a tela.
 */
function createSeededRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    // LCG: X_{n+1} = (aX_n + c) mod 2^32
    state = (1664525 * state + 1013904223) >>> 0;
    // retorna [0, 1)
    return state / 2 ** 32;
  };
}

function clampInt(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function pick<T>(rng: () => number, arr: T[]) {
  return arr[Math.floor(rng() * arr.length)];
}

function generateBots(rng: () => number, count: number, mePoints: number): Array<{ user: LeaderboardUser; totalPoints: number }> {
  const firstNames = [
    "Luna", "Theo", "Maya", "Caio", "Nina", "Enzo", "Iris", "Ryan", "Jade", "Noah",
    "Bia", "Davi", "Lia", "Gabi", "Vini", "Yasmin", "Rafa", "Isa", "João", "Anna",
  ];
  const lastNames = [
    "Silva", "Santos", "Oliveira", "Souza", "Lima", "Costa", "Pereira", "Ferreira", "Almeida", "Rodrigues",
  ];

  // Queremos bots "realistas": alguns acima, alguns abaixo.
  // Se mePoints for baixo (usuário novo), ainda assim gera uma faixa mínima.
  const base = Math.max(mePoints, 50);

  const bots: Array<{ user: LeaderboardUser; totalPoints: number }> = [];

  for (let i = 0; i < count; i++) {
    const name = `${pick(rng, firstNames)} ${pick(rng, lastNames)}`;
    const id = `bot_${i + 1}`;

    // Distribuição: mistura de faixas (abaixo / perto / acima)
    const r = rng();
    let pointsRaw: number;

    if (r < 0.55) {
      // maioria perto do usuário (±30%)
      const factor = 0.7 + rng() * 0.6; // 0.7 .. 1.3
      pointsRaw = base * factor;
    } else if (r < 0.85) {
      // alguns mais fortes
      const factor = 1.2 + rng() * 0.9; // 1.2 .. 2.1
      pointsRaw = base * factor;
    } else {
      // poucos bem abaixo
      const factor = 0.25 + rng() * 0.45; // 0.25 .. 0.70
      pointsRaw = base * factor;
    }

    const totalPoints = clampInt(pointsRaw, 10, 999999);

    bots.push({
      user: { id, name, avatar: null },
      totalPoints,
    });
  }

  return bots;
}

/**
 * Monta o ranking final (você + bots), ordena por pontos e calcula posição.
 * Futuro: trocar bots por dados do backend e continuar usando esta função.
 */
export function buildLeaderboard(params: BuildLeaderboardParams): {
  entries: LeaderboardEntry[];
  myEntry: LeaderboardEntry;
} {
  const botCount = params.botCount ?? 25;
  const seed = params.seed ?? 20260224;

  const rng = createSeededRng(seed);

  const me = {
    user: {
      id: params.me.id,
      name: params.me.name,
      avatar: params.me.avatar ?? null,
    },
    totalPoints: clampInt(params.me.totalPoints, 0, 999999),
  };

  const bots = generateBots(rng, botCount, me.totalPoints);

  // Junta tudo
  const raw = [me, ...bots];

  // Ordena: pontos desc; desempate por name (estável)
  raw.sort((a, b) => {
    if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
    return a.user.name.localeCompare(b.user.name);
  });

  // Calcula posição (1-based)
  const entries: LeaderboardEntry[] = raw.map((item, index) => ({
    user: item.user,
    totalPoints: item.totalPoints,
    position: index + 1,
  }));

  const myEntry = entries.find((e) => e.user.id === me.user.id);
  if (!myEntry) {
    // Não deveria acontecer, mas por segurança:
    throw new Error("buildLeaderboard: não foi possível localizar o usuário atual no ranking.");
  }

  return { entries, myEntry };
}