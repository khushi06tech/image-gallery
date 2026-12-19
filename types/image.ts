export type Category = "Nature" | "Technology" | "People" | "Architecture";

export type ImageItem = {
  id: number;
  name: string;
  category: Category;
  publicId: string;
};