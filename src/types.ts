export type FanRank =
  | 'Civil'
  | 'Agente de SHIELD'
  | 'Variante de Loki'
  | 'Agente de la AVT'
  | 'Maestro de las Artes Místicas'
  | 'The Watcher'
  | 'Rey de las Apuestas';

export interface UserProfile {
  uid: string;
  email: string | null;
  username: string; // e.g., "@variante_loki"
  displayName: string;
  avatarUrl: string;
  fanRank: FanRank;
  bio?: string;
  createdAt: string;
  publishedTheoriesCount: number;
  savedReviewsCount: number;
  nexusEventPoints: number; // Monedas Nexus para apostar
}

export interface Review {
  id: string;
  author: string;
  authorAvatar?: string;
  authorBadge?: string;
  rating: number; // 1 to 10
  date: string;
  title: string;
  content: string;
  likes: number;
  userLiked?: boolean;
}

export interface AlternateChange {
  id: string;
  author: string;
  authorBadge?: string;
  date: string;
  title: string;
  divergencePoint: string;
  proposalDetails: string;
  multiverseImpact: string;
  nexusLevel: 'Leve' | 'Moderado' | 'Evento Nexus Crítico' | 'Línea Sagrada Rota';
  upvotes: number;
  userUpvoted?: boolean;
}

export interface Series {
  id: string;
  title: string;
  originalTitle: string;
  year: number;
  phase: string; // e.g. "Fase 1", "Fase 2", "Fase 3", "Fase 4", "Fase 5", "Fase 6"
  saga: string;
  posterUrl: string;
  bannerUrl: string;
  rating: number;
  seasons: number;
  episodesCount: number;
  reviewCount: number;
  alternateCount: number;
  synopsis: string;
  showrunner: string;
  platform: string;
  nexusStatus: string;
  keyVariants: string[];
  reviews: Review[];
  alternateChanges: AlternateChange[];
}

export interface Movie {
  id: string;
  title: string;
  originalTitle: string;
  year: number;
  phase: string; // e.g. "Fase 1", "Fase 2", "Fase 3", "Fase 4", "Fase 5", "Fase 6"
  saga: string;
  posterUrl: string;
  bannerUrl: string;
  rating: number;
  durationMinutes: number;
  director: string;
  boxOffice: string;
  reviewCount: number;
  alternateCount: number;
  synopsis: string;
  nexusStatus: string;
  keyCharacters: string[];
  reviews: Review[];
  alternateChanges: AlternateChange[];
}

export interface BettorLeader {
  rank: number;
  username: string;
  displayName: string;
  avatarUrl: string;
  fanRank: FanRank;
  coinsWon: number;
  totalBets: number;
  winRatePercentage: number;
  badge: string;
}

export interface TheoryComment {
  id: string;
  author: string;
  authorAvatar?: string;
  authorBadge?: string;
  content: string;
  date: string;
  likes: number;
  userLiked?: boolean;
}

export interface Theory {
  id: string;
  author: string;
  authorBadge?: string;
  title: string;
  seriesTitle: string;
  category: 'Spider-Man: Brand New Day' | 'Secret Wars' | 'Doomsday' | 'X-Men' | 'Vision Quest';
  content: string;
  evidence: string[];
  credibilityScore: number;
  upvotes: number;
  userUpvoted?: boolean;
  commentsCount: number;
  date: string;
  yesCoins: number;
  noCoins: number;
  comments?: TheoryComment[];
}

