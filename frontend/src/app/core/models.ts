export interface GeoPoint {
  type?: 'Point';
  coordinates?: [number, number];
  address?: string;
}

export interface VisitInfo {
  schedule?: string;
  ticketPrice?: string;
  accessibility?: string;
  website?: string;
  phone?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'editor' | 'viewer';
  status: boolean;
}

export interface PointOfInterest {
  _id: string;
  name: string;
  slug?: string;
  category: string;
  shortDescription?: string;
  description?: string;
  history?: string;
  location?: GeoPoint;
  images?: string[];
  audioGuideUrl?: string;
  visitInfo?: VisitInfo;
  tags?: string[];
  publicationStatus: 'draft' | 'published' | 'archived';
  isFeatured?: boolean;
  status: boolean;
}

export interface HeritageHouse {
  _id: string;
  name: string;
  slug?: string;
  code: string;
  address?: string;
  constructionPeriod?: string;
  architecturalStyle?: string;
  heritageLevel?: 'national' | 'regional' | 'local';
  shortDescription?: string;
  history?: string;
  ownersHistory?: string;
  facadeImageUrl?: string;
  images?: string[];
  location?: GeoPoint;
  visitInfo?: VisitInfo;
  tags?: string[];
  publicationStatus: 'draft' | 'published' | 'archived';
  isFeatured?: boolean;
  status: boolean;
}

export interface RouteStop {
  order: number;
  placeType: 'pointOfInterest' | 'heritageHouse';
  placeId: string;
  title: string;
  notes?: string;
  estimatedMinutes?: number;
}

export interface TourRoute {
  _id: string;
  name: string;
  slug?: string;
  description?: string;
  theme: string;
  durationMinutes?: number;
  distanceMeters?: number;
  difficulty?: 'easy' | 'moderate' | 'demanding';
  stops: RouteStop[];
  images?: string[];
  publicationStatus: 'draft' | 'published' | 'archived';
  isFeatured?: boolean;
  status: boolean;
}

export interface CitizenReport {
  _id: string;
  title: string;
  description: string;
  category: string;
  placeType?: string;
  placeId?: string;
  location?: GeoPoint;
  images?: string[];
  reporter?: { name?: string; email?: string; phone?: string };
  reportStatus: 'pending' | 'reviewing' | 'resolved' | 'rejected';
  priority: 'low' | 'medium' | 'high';
  resolutionNotes?: string;
  resolvedAt?: string;
  createdAt: string;
  status: boolean;
}

export interface GuideSource {
  entity: 'PointOfInterest' | 'HeritageHouse' | 'TourRoute';
  id: string;
  title: string;
  url?: string;
}

export interface GuideMessage {
  role: 'user' | 'assistant';
  content: string;
  sources?: GuideSource[];
  provider?: string;
  createdAt?: string;
}

export interface GuideConversation {
  sessionId: string;
  language: 'es' | 'en';
  messages: GuideMessage[];
  provider: string;
}

export interface GuideReply {
  sessionId: string;
  reply: string;
  sources: GuideSource[];
  provider: string;
  messageCount: number;
}

export interface Recommendation {
  type: 'PointOfInterest' | 'HeritageHouse' | 'TourRoute';
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  image?: string | null;
  location?: GeoPoint | string | null;
  url: string;
  durationMinutes?: number;
  stops?: number;
  reason: string;
}

export interface RecommendationResult {
  criteria: { interests: string[]; category?: string | null; minutes: number; limit: number };
  items: Recommendation[];
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface ApiEnvelope<T> {
  ok: boolean;
  data: T;
}

export interface ApiError {
  ok: false;
  error: {
    code: string;
    message: string;
    details?: Array<{ field: string; message: string }>;
  };
}
