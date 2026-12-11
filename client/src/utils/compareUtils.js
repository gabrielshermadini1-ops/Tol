export const SCORE_CATEGORIES = [
  { key: 'cpu', label: 'CPU' },
  { key: 'gpu', label: 'GPU' },
  { key: 'camera', label: 'Camera' },
  { key: 'display', label: 'Display' },
  { key: 'battery', label: 'Battery' },
  { key: 'performance', label: 'Performance' },
  { key: 'build_quality', label: 'Build Quality' },
  { key: 'software', label: 'Software' },
];

export const USAGE_SEGMENTS = [
  {
    id: 'gaming',
    icon: '🎮',
    title: 'Gaming',
    subtitle: 'თამაშები და გრაფიკა',
    weights: { gpu: 0.35, performance: 0.3, cpu: 0.2, display: 0.15 },
    focusLabel: 'GPU, Performance და CPU',
  },
  {
    id: 'photography',
    icon: '📸',
    title: 'Photography',
    subtitle: 'ფოტო და ვიდეო გადაღება',
    weights: { camera: 0.65, display: 0.2, software: 0.15 },
    focusLabel: 'Camera და Display',
  },
  {
    id: 'battery',
    icon: '🔋',
    title: 'Battery Life',
    subtitle: 'ავტონომიურობა',
    weights: { battery: 0.65, software: 0.2, performance: 0.15 },
    focusLabel: 'Battery და Software ოპტიმიზაცია',
  },
  {
    id: 'daily',
    icon: '📱',
    title: 'Daily Use',
    subtitle: 'ყოველდღიური მოხმარება',
    weights: { performance: 0.3, software: 0.3, battery: 0.25, display: 0.15 },
    focusLabel: 'Performance, Software და Battery ბალანსი',
  },
  {
    id: 'media',
    icon: '🎬',
    title: 'Media & Display',
    subtitle: 'ვიდეოები და კონტენტი',
    weights: { display: 0.6, build_quality: 0.2, battery: 0.2 },
    focusLabel: 'Display და ავტონომიურობა',
  },
  {
    id: 'build',
    icon: '💎',
    title: 'Build Quality',
    subtitle: 'კორპუსი და გამძლეობა',
    weights: { build_quality: 0.75, display: 0.15, performance: 0.1 },
    focusLabel: 'Build Quality და მასალების ხარისხი',
  },
];

const CONDITION_RANK = {
  A: 4,
  B: 3,
  C: 2,
  E: 1,
};

export function getValidScore(scores, key) {
  if (!scores || typeof scores !== 'object') return null;
  const val = scores[key];
  if (val === undefined || val === null || val === '') return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}

export function hasCompleteScores(product) {
  return SCORE_CATEGORIES.every(
    ({ key }) => getValidScore(product?.scores, key) !== null
  );
}

export function calculateAverageScore(product) {
  const values = SCORE_CATEGORIES.map(({ key }) =>
    getValidScore(product?.scores, key)
  ).filter((val) => val !== null);

  if (values.length === 0) return null;
  const sum = values.reduce((acc, val) => acc + val, 0);
  return Number((sum / values.length).toFixed(2));
}

export function calculateWeightedScore(product, weights) {
  let weightedSum = 0;
  let totalWeight = 0;

  for (const [key, weight] of Object.entries(weights)) {
    const score = getValidScore(product?.scores, key);
    if (score !== null) {
      weightedSum += score * weight;
      totalWeight += weight;
    }
  }

  if (totalWeight === 0) return null;
  return Number((weightedSum / totalWeight).toFixed(2));
}

export function evaluateSegment(segment, phoneA, phoneB) {
  const scoreA = calculateWeightedScore(phoneA, segment.weights);
  const scoreB = calculateWeightedScore(phoneB, segment.weights);

  if (scoreA === null || scoreB === null) {
    return {
      scoreA,
      scoreB,
      winner: 'incomplete',
      winnerName: '',
      explanation:
        'ერთ-ერთ ტელეფონს არ აქვს შეფასების სრული მონაცემები ამ სეგმენტის გამოსათვლელად.',
    };
  }

  const diff = Number(Math.abs(scoreA - scoreB).toFixed(2));

  if (diff < 0.05) {
    return {
      scoreA,
      scoreB,
      winner: 'tie',
      winnerName: 'ფრე',
      explanation: `ორივე მოდელი თანაბარ შედეგს აჩვენებს (${scoreA} vs ${scoreB}) — ${segment.focusLabel} კრიტერიუმებით ძალები გათანაბრებულია.`,
    };
  }

  const isAWinner = scoreA > scoreB;
  const winnerPhone = isAWinner ? phoneA : phoneB;

  return {
    scoreA,
    scoreB,
    winner: isAWinner ? 'A' : 'B',
    winnerName: winnerPhone.name,
    explanation: `${winnerPhone.name} ლიდერობს ${diff} ქულით (${scoreA} vs ${scoreB}) ძირითადი პარამეტრების — ${segment.focusLabel}-ის უკეთესი შედეგის ხარჯზე.`,
  };
}

export function comparePrices(phoneA, phoneB) {
  const priceA = Number(phoneA?.price);
  const priceB = Number(phoneB?.price);

  if (!Number.isFinite(priceA) || !Number.isFinite(priceB)) {
    return { winner: 'unknown', label: 'ფასის შედარება მიუწვდომელია' };
  }

  if (priceA === priceB) {
    return { winner: 'tie', label: 'ორივე ტელეფონს ერთნაირი ფასი აქვს' };
  }

  const diff = Math.abs(priceA - priceB);
  const cheaperPhone = priceA < priceB ? phoneA : phoneB;
  return {
    winner: priceA < priceB ? 'A' : 'B',
    label: `${cheaperPhone.name} უფრო იაფია $${Number.isInteger(diff) ? diff : diff.toFixed(2)}-ით`,
  };
}

export function compareConditions(phoneA, phoneB) {
  const condA = String(phoneA?.condition ?? '').trim().toUpperCase();
  const condB = String(phoneB?.condition ?? '').trim().toUpperCase();
  const rankA = CONDITION_RANK[condA] || 0;
  const rankB = CONDITION_RANK[condB] || 0;

  if (!rankA || !rankB) {
    return { winner: 'unknown', label: `${condA || '—'} vs ${condB || '—'}` };
  }

  if (rankA === rankB) {
    return { winner: 'tie', label: `ორივე ერთნაირ მდგომარეობაშია (${condA})` };
  }

  const betterPhone = rankA > rankB ? phoneA : phoneB;
  return {
    winner: rankA > rankB ? 'A' : 'B',
    label: `${betterPhone.name} უკეთეს მდგომარეობაშია (${condA} vs ${condB})`,
  };
}
