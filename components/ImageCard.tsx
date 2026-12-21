import { CldImage } from "next-cloudinary";
import { ImageItem } from "../types/image";

type Props = {
  image: ImageItem;
  isFavorite: boolean;
  onSelect: (image: ImageItem) => void;
  onToggleFavorite: (id: string) => void;
};

export default function ImageCard({ image, isFavorite, onSelect, onToggleFavorite }: Props) {
  return (
    <div className="fade-up group relative overflow-hidden rounded-2xl bg-white shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:bg-slate-800">
      <button onClick={() => onSelect(image)} className="block w-full text-left">
        <div className="relative h-52 overflow-hidden bg-slate-200 dark:bg-slate-700">
          <CldImage
            src={image.publicId}
            alt={image.name}
            width={600}
            height={400}
            crop="fill"
            sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
          />
          <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur">
            {image.category}
          </span>
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-slate-800 dark:text-slate-100">{image.name}</h3>
        </div>
      </button>

      <button
        onClick={() => onToggleFavorite(image.id)}
        aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
        className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-lg shadow transition hover:scale-110 active:scale-90 dark:bg-slate-900/80"
      >
        {isFavorite ? "❤️" : "🤍"}
      </button>
    </div>
  );
}