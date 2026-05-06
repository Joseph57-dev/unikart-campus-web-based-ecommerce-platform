export type Location = "Town Campus Hall" | "Kihumuro Halls";

export interface Item {
  itemId: string;
  title: string;
  price: number;
  location: Location;
  description: string;
  createdAt: string;
  imageUrl?: string;
  category?: string;
  rating?: number;
  reviewCount?: number;
  oldPrice?: number;
}

export interface CartItem extends Item {
  quantity: number;
}

export interface CreateItemInput {
  title: string;
  price: number;
  location: Location;
  description: string;
}

export interface ApiErrorBody {
  detail?: string;
  message?: string;
}

export interface AuthUser {
  email: string;
  name?: string;
}
