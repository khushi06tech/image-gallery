import { Category } from "../types/image";

export type CategoryOption = "All" | Category;

type Props = {
  selected: CategoryOption;
  onSelect: (category: CategoryOption) => void;
};

const categories: CategoryOption[] = [
  "All",
  "Nature",
  "Technology",
  "People",
  "Architecture",
];

export default function CategoryFilter({ selected, onSelect }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {categories.map((category) => (
        <button
          key={category}
          onClick={() => onSelect(category)}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
            selected === category
              ? "bg-blue-600 text-white"
              : "bg-white text-gray-700 hover:bg-gray-200"
          }`}
        >
          {category}
        </button>
      ))}
    </div>
  );
}