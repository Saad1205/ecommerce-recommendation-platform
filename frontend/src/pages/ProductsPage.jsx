
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { getCategories, getProductsPage } from "../api/store";
import ProductCard from "../components/ProductCard";
import SkeletonCard from "../components/SkeletonCard";


const ProductsPage = () => {

  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategory = searchParams.get("category") || "all";

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);


  // Load categories once when the page opens

  useEffect(() => {

    const loadCategories = async () => {

      try {
        const categoryData = await getCategories();
        setCategories(categoryData);
      } catch {
        setCategories([]);
      }

    };

    loadCategories();

  }, [retryCount]);


  // Load the current page of products from the backend

  useEffect(() => {

    const loadProducts = async () => {

      setLoading(true);
      setError("");

      try {

        const data = await getProductsPage({ page });

        setProducts(data.results);
        setHasNext(Boolean(data.next));
        setHasPrevious(Boolean(data.previous));

      } catch (err) {

        if (err.response?.status === 429) {
          setError("Too many requests in a short time. Wait a moment or log in for higher limits.");
        } else {
          setError("Unable to reach the store server right now.");
        }

      } finally {

        setLoading(false);

      }

    };


    loadProducts();

  }, [page, retryCount]);


  // Update the URL query parameter when a category button is clicked

  const handleCategorySelect = (categoryId) => {

    if (categoryId === "all") {
      setSearchParams({});
    } else {
      setSearchParams({ category: String(categoryId) });
    }

  };


  const handleResetFilters = () => {

    setSearchTerm("");
    setSortBy("default");
    setSearchParams({});

  };


  // Filter products by selected category and search text

  const query = searchTerm.trim().toLowerCase();

  const filteredProducts = products.filter((product) => {

    const matchesCategory =
      selectedCategory === "all" ||
      String(product.category) === selectedCategory;

    const matchesSearch =
      !query ||
      product.name.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query) ||
      (product.category_name || "").toLowerCase().includes(query);

    return matchesCategory && matchesSearch;

  });


  // Sort the filtered products

  const sortedProducts = [...filteredProducts];

  if (sortBy === "price-asc") {
    sortedProducts.sort((a, b) => Number(a.price) - Number(b.price));
  } else if (sortBy === "price-desc") {
    sortedProducts.sort((a, b) => Number(b.price) - Number(a.price));
  } else if (sortBy === "name-asc") {
    sortedProducts.sort((a, b) => a.name.localeCompare(b.name));
  }


  return (

    <section className="catalog-page fade-up">


      {/* Page Header */}

      <div className="catalog-header">

        <div>

          <h1>Product Catalog</h1>

          <p className="catalog-subtitle">
            Search, filter by category, or sort to find exactly what you need.
          </p>

        </div>


        <span className="catalog-count">
          {sortedProducts.length}{" "}
          {sortedProducts.length === 1 ? "product" : "products"}
        </span>

      </div>


      {/* Search & Sort Controls */}

      <div className="catalog-controls">

        <div className="search-input-wrap">

          <svg
            className="search-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>


          <input
            type="search"
            className="form-input catalog-search-input"
            placeholder="Search products by name, description, or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search products"
          />

        </div>


        <select
          className="form-input catalog-sort"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort products"
        >

          <option value="default">Sort: Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="name-asc">Name: A to Z</option>

        </select>

      </div>


      {/* Category Filter Pills */}

      <div className="category-pills" role="group" aria-label="Filter by category">

        <button
          type="button"
          className={
            selectedCategory === "all" ? "pill-btn active" : "pill-btn"
          }
          onClick={() => handleCategorySelect("all")}
        >
          All Categories
        </button>


        {categories.map((category) => (

          <button
            key={category.id}
            type="button"
            className={
              selectedCategory === String(category.id)
                ? "pill-btn active"
                : "pill-btn"
            }
            onClick={() => handleCategorySelect(category.id)}
          >
            {category.name}
          </button>

        ))}

      </div>


      {/* Sleek Retry Banner */}

      {error && (
        <div className="retry-banner" role="alert">

          <div>
            <strong>Connection hiccup</strong>
            <p>{error}</p>
          </div>


          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setRetryCount((prev) => prev + 1)}
          >
            Retry Connection
          </button>

        </div>
      )}


      {/* Loading Skeletons / Empty / Product Grid */}

      {loading ? (
        <div className="product-grid">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : sortedProducts.length === 0 ? (
        <div className="status-box empty-catalog">

          <p>No products match your current search or filters.</p>

          <button
            type="button"
            className="btn btn-outline"
            onClick={handleResetFilters}
          >
            Reset Filters
          </button>

        </div>
      ) : (
        <>

          <div className="product-grid">

            {sortedProducts.map((product) => (

              <ProductCard
                key={product.id}
                product={product}
              />

            ))}

          </div>


          {/* Pagination Controls */}

          {(hasPrevious || hasNext) && (
            <div className="pagination-bar">

              <button
                type="button"
                className="btn btn-outline"
                disabled={!hasPrevious}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              >
                &larr; Previous
              </button>


              <span className="pagination-label">
                Page {page}
              </span>


              <button
                type="button"
                className="btn btn-outline"
                disabled={!hasNext}
                onClick={() => setPage((prev) => prev + 1)}
              >
                Next &rarr;
              </button>

            </div>
          )}

        </>
      )}

    </section>

  );

};


export default ProductsPage;
