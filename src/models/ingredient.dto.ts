export interface IngredientDto {
  guid?: string; // UUID from backend
  name: string;
  brand: string;
  price: number;
  status: boolean;
  observations: string;
}