export interface Menu {
  _id?: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  isVeg: boolean;
  isAvailable: boolean;
}

export interface MenuResponse {
  message: string;
  items: Menu[];
}