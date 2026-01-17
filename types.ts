
export interface DesignSession {
  id: string;
  prompt: string;
  imageUrl: string;
  timestamp: number;
}

export interface ShoppingResult {
  title: string;
  uri: string;
}

export interface GroundingMetadata {
  groundingChunks?: Array<{
    web?: {
      uri: string;
      title: string;
    }
  }>;
}
