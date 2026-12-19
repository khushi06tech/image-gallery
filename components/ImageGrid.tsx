import { ImageItem } from "../types/image";
import ImageCard from "./ImageCard";

type Props = {
  images: ImageItem[];
  onSelect: (image: ImageItem) => void;
};

export default function ImageGrid({ images, onSelect }: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {images.map((image) => (
        <ImageCard key={image.id} image={image} onSelect={onSelect} />
      ))}
    </div>
  );
}