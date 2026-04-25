export interface User {
  id: string;
  email: string;
  name: string | null;
  createdAt: string;
}

export interface Comment {
  id: string;
  text: string;
  createdAt: string;
  user: { id: string; name: string | null; email: string };
}

export interface OrderLinks {
  zomato: string;
  swiggy: string;
  googleMaps: string;
}

export interface Video {
  id: string;
  title: string;
  videoUrl: string;
  thumbnail: string | null;
  dishName: string;
  restaurantName: string;
  location: string;
  createdById: string;
  createdAt: string;
  likeCount: number;
  searchQuery: string;
  orderLinks: OrderLinks;
  isLiked?: boolean;
  isSaved?: boolean;
}

export interface PageResponse<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AuthResponse {
  user: User;
  token: string;
}
