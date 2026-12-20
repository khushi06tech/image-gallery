import { CldImage } from "next-cloudinary";
import { ImageItem } from "../types/image";

type Props = {
  image: ImageItem;
  isFavorite: boolean;
  onSelect: (image: ImageItem) => void;
  onToggleFavorite: (id: number) => void;
};

export default function ImageCard({ image, isFavorite, onSelect, onToggleFavorite }: Props) {
  return (
    <div className="relative overflow-hidden rounded-lg bg-white shadow transition hover:shadow-lg">
      <button onClick={() => onSelect(image)} className="block w-full text-left">
        <CldImage
          src={image.publicId}
          alt={image.name}
          width={600}
          height={400}
          crop="fill"
          sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="h-48 w-full object-cover"
        />
        <div className="p-3">
          <h3 className="font-semibold text-gray-800">{image.name}</h3>
          <p className="text-sm text-gray-500">{image.category}</p>
        </div>
      </button>

      <button
        onClick={() => onToggleFavorite(image.id)}
        aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
        className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-1 text-lg shadow"
      >
        {isFavorite ? "❤️" : "🤍"}
      </button>
    </div>
  );
}