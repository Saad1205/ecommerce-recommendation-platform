
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { getCategories, getProductsPage } from "../api/store";
import ProductCard from "../components/ProductCard";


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

  }, []);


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

      } catch {

        setError("Could not load products. Make sure the backend server is running.");

      } finally {

        setLoading(false);

      }

    };


    loadProducts();

  }, [page]);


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

    <section className="catalog-page">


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

        <input
          type="search"
          className="form-input catalog-search"
          placeholder="Search products by name, description, or category..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          aria-label="Search products"
        />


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


      {/* Error State */}

      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}


      {/* Loading / Empty / Product Grid */}

      {loading ? (
        <div className="status-box">
          Loading products...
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
