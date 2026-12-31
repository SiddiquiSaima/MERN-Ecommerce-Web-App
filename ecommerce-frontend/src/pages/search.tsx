import { useState } from "react";
import PageMessage from "../components/page-message";
import ProductCard from "../components/product-card";
import { useDebounce } from "../hooks/useDebounce";
import { useFetch } from "../hooks/useFetch";
import { Product } from "../types/models";
import { rupees } from "../utils/format";

type Filters = { categories: string[]; maxPrice: number };
type Results = { products: Product[]; totalPages: number };

const Search = () => {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("");
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);

  const { data: filters } = useFetch<Filters>("/products/filters");

  const query = useDebounce(
    new URLSearchParams({
      search,
      sort,
      category,
      page: String(page),
      ...(maxPrice !== null && { maxPrice: String(maxPrice) }),
    }).toString()
  );
  const { data, error } = useFetch<Results>(`/products?${query}`);

  const highestPrice = filters?.maxPrice ?? 0;
  const totalPages = data?.totalPages ?? 1;

  // Changing a filter gives a new list, so start again from its first page.
  const changeFilter = <T,>(setter: (value: T) => void, value: T) => {
    setter(value);
    setPage(1);
  };

  return (
    <div className="product-search-page">
      <aside>
        <h2>Filters</h2>

        <div>
          <h4>Sort</h4>
          <select
            aria-label="Sort"
            value={sort}
            onChange={(e) => changeFilter(setSort, e.target.value)}
          >
            <option value="">Newest</option>
            <option value="asc">Price (Low To High)</option>
            <option value="dsc">Price (High To Low)</option>
          </select>
        </div>

        <div>
          <h4>Max Price: {rupees(maxPrice ?? highestPrice)}</h4>
          <input
            aria-label="Max price"
            type="range"
            min={0}
            max={highestPrice}
            value={maxPrice ?? highestPrice}
            onChange={(e) => changeFilter(setMaxPrice, Number(e.target.value))}
          />
        </div>

        <div>
          <h4>Category</h4>
          <select
            aria-label="Category"
            value={category}
            onChange={(e) => changeFilter(setCategory, e.target.value)}
          >
            <option value="">All</option>
            {filters?.categories.map((i) => (
              <option key={i} value={i}>
                {i[0].toUpperCase() + i.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </aside>

      <main>
        <h1>Products</h1>
        <input
          type="text"
          placeholder="Search By Name.."
          value={search}
          onChange={(e) => changeFilter(setSearch, e.target.value)}
        />

        <div className="search-product-list">
          {!data || error ? (
            <PageMessage error={error} />
          ) : data.products.length > 0 ? (
            data.products.map((i) => <ProductCard key={i._id} product={i} />)
          ) : (
            <p className="page-message">No products found</p>
          )}
        </div>

        <article>
          <button
            disabled={page <= 1}
            onClick={() => setPage((prev) => prev - 1)}
          >
            prev
          </button>
          <span>
            {page} of {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((prev) => prev + 1)}
          >
            next
          </button>
        </article>
      </main>
    </div>
  );
};

export default Search;
