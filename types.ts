
export interface PriceEntry {
  date: string;
  buyPrice: number;
  sellPrice: number; // Buyback price
}

export enum Trend {
  UP = 'Naik',
  DOWN = 'Turun',
  SIDEWAYS = 'Sideways'
}

export enum Action {
  BUY = 'Beli',
  HOLD = 'Tahan',
  SELL = 'Jual'
}

export interface Analysis {
  diffAmount: number;
  diffPercentage: number;
  trend: Trend;
  recommendation: {
    action: Action;
    reason: string;
  };
}

export interface GoldData {
  current: PriceEntry;
  history: PriceEntry[];
  analysis: Analysis;
  sources: { title: string; uri: string }[];
}

// Community Types
export interface Comment {
  id: string;
  author: string;
  content: string;
  timestamp: number;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  author: string;
  category: string;
  timestamp: number;
  comments: Comment[];
  likes: number;
}

export interface Notification {
  id: string;
  postId: string;
  message: string;
  author: string;
  timestamp: number;
  isRead: boolean;
}
