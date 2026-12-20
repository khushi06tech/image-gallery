import { ImageItem } from "../types/image";
import ImageCard from "./ImageCard";

type Props = {
  images: ImageItem[];
  favoriteIds: number[];
  onSelect: (image: ImageItem) => void;
  onToggleFavorite: (id: number) => void;
};

export default function ImageGrid({ images, favoriteIds, onSelect, onToggleFavorite }: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {images.map((image) => (
        <ImageCard
          key={image.id}
          image={image}
          isFavorite={favoriteIds.includes(image.id)}
          onSelect={onSelect}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </div>
  );
}