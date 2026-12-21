export type Category = "Nature" | "Technology" | "People" | "Architecture";

export type ImageItem = {
  id: string;
  name: string;
  category: Category;
  publicId: string;
};