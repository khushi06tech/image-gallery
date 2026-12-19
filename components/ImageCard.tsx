import { CldImage } from "next-cloudinary";
import { ImageItem } from "../types/image";

type Props = {
  image: ImageItem;
  onSelect: (image: ImageItem) => void;
};

export default function ImageCard({ image, onSelect }: Props) {
  return (
    <button
      onClick={() => onSelect(image)}
      className="overflow-hidden rounded-lg bg-white text-left shadow transition hover:shadow-lg"
    >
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
  );
}