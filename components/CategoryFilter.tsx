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
          className={`rounded-full px-4 py-2 text-sm font-medium transition active:scale-95 ${
            selected === category
              ? "bg-gradient-to-r from-indigo-600 to-pink-500 text-white shadow-md"
              : "bg-white/80 text-slate-700 hover:bg-white hover:shadow dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-700"
          }`}
        >
          {category}
        </button>
      ))}
    </div>
  );
}