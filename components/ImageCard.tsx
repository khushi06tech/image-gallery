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
      <img
        src={image.url}
        alt={image.name}
        className="h-48 w-full object-cover"
      />
      <div className="p-3">
        <h3 className="font-semibold text-gray-800">{image.name}</h3>
        <p className="text-sm text-gray-500">{image.category}</p>
      </div>
    </button>
  );
}