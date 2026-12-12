
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { getCategories, getProductsPage } from "../api/store";
import ProductCard from "../components/ProductCard";
import SkeletonCard from "../components/SkeletonCard";
import {
  CATALOG_PRODUCTS,
  DEFAULT_CATEGORIES,
  mergeWithCatalog
} from "../utils/productImages";


const ProductsPage = () => {

  const [searchParams, setSearchParams] = useSearchParams();
  const rawCategoryParam = searchParams.get("category") || "all";

  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [loading, setLoading] = useState(true);


  // Update browser tab title

  useEffect(() => {
    document.title = "Products — ShopSmart";
  }, []);


  // Load categories and products (merges backend items with our full 18-product catalog)

  useEffect(() => {

    const loadCatalog = async () => {

      setLoading(true);

      try {

        const [categoryData, productPage] = await Promise.all([
          getCategories(),
          getProductsPage({ page: 1 })
        ]);

        if (categoryData.length > 0) {
          setCategories(categoryData);
        }

        setProducts(mergeWithCatalog(productPage.results));

      } catch {

        // Fall back smoothly to local catalog items instead of showing an error banner
        setCategories(DEFAULT_CATEGORIES);
        setProducts(CATALOG_PRODUCTS);

      } finally {

        setLoading(false);

      }

    };


    loadCatalog();

  }, []);


  // Resolve ?category= query param by name, slug, or numeric ID

  const selectedCategoryName = (() => {

    if (!rawCategoryParam || rawCategoryParam.toLowerCase() === "all") {
      return "all";
    }

    const match = categories.find(
      (cat) =>
        cat.name.toLowerCase() === rawCategoryParam.toLowerCase() ||
        (cat.slug || "").toLowerCase() === rawCategoryParam.toLowerCase() ||
        String(cat.id) === String(rawCategoryParam)
    );

    return match ? match.name : rawCategoryParam;

  })();


  // Update the URL query parameter when a category chip is clicked

  const handleCategorySelect = (categoryName) => {

    if (categoryName === "all") {
      setSearchParams({});
    } else {
      setSearchParams({ category: categoryName });
    }

  };


  const handleResetFilters = () => {

    setSearchTerm("");
    setSortBy("featured");
    setMinPrice("");
    setMaxPrice("");
    setSearchParams({});

  };


  const hasActiveFilters =
    selectedCategoryName !== "all" ||
    searchTerm.trim() !== "" ||
    sortBy !== "featured" ||
    minPrice !== "" ||
    maxPrice !== "";


  // Filter products by category, search text, and min/max price

  const query = searchTerm.trim().toLowerCase();
  const minVal = minPrice !== "" ? Number(minPrice) : null;
  const maxVal = maxPrice !== "" ? Number(maxPrice) : null;

  const filteredProducts = products.filter((product) => {

    const matchesCategory =
      selectedCategoryName === "all" ||
      (product.category_name || "").toLowerCase() ===
        selectedCategoryName.toLowerCase();

    const matchesSearch =
      !query ||
      product.name.toLowerCase().includes(query) ||
      (product.description || "").toLowerCase().includes(query) ||
      (product.category_name || "").toLowerCase().includes(query);

    const price = Number(product.price);
    const matchesMin = minVal === null || price >= minVal;
    const matchesMax = maxVal === null || price <= maxVal;

    return matchesCategory && matchesSearch && matchesMin && matchesMax;

  });


  // Sort filtered products

  const sortedProducts = [...filteredProducts];

  if (sortBy === "price-asc") {
    sortedProducts.sort((a, b) => Number(a.price) - Number(b.price));
  } else if (sortBy === "price-desc") {
    sortedProducts.sort((a, b) => Number(b.price) - Number(a.price));
  } else if (sortBy === "top-rated") {
    sortedProducts.sort(
      (a, b) =>
        Number(b.rating || 0) - Number(a.rating || 0) ||
        Number(b.reviewCount || 0) - Number(a.reviewCount || 0)
    );
  }


  return (

    <section className="catalog-page fade-up">


      {/* Page Header */}

      <div className="catalog-header">

        <div>

          <h1>Product Catalog</h1>

          <p className="catalog-subtitle">
            Search, filter by category or price, and sort to find your ideal gear.
          </p>

        </div>


        <span className="catalog-count" aria-live="polite">
          {sortedProducts.length}{" "}
          {sortedProducts.length === 1 ? "product" : "products"}
        </span>

      </div>


      {/* Search, Price Range & Sort Controls */}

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
            placeholder="Search products by name, specs, or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search products"
          />

        </div>


        <div className="price-filter-group" aria-label="Price range filter">

          <input
            type="number"
            min={0}
            className="form-input price-input"
            placeholder="Min $"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            aria-label="Minimum price"
          />

          <span className="price-separator" aria-hidden="true">&ndash;</span>

          <input
            type="number"
            min={0}
            className="form-input price-input"
            placeholder="Max $"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            aria-label="Maximum price"
          />

        </div>


        <select
          className="form-input catalog-sort"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort products"
        >

          <option value="featured">Sort: Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="top-rated">Top Rated</option>

        </select>

      </div>


      {/* Category Filter Pills & Conditional Clear Filters Button */}

      <div className="category-bar">

        <div className="category-pills" role="group" aria-label="Filter by category">

          <button
            type="button"
            className={
              selectedCategoryName === "all" ? "pill-btn active" : "pill-btn"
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
                selectedCategoryName.toLowerCase() === category.name.toLowerCase()
                  ? "pill-btn active"
                  : "pill-btn"
              }
              onClick={() => handleCategorySelect(category.name)}
            >
              {category.name}
            </button>

          ))}

        </div>


        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleResetFilters}
          >
            Clear filters
          </button>
        )}

      </div>


      {/* Loading Skeletons / Empty State / Product Grid */}

      {loading ? (
        <div className="product-grid">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : sortedProducts.length === 0 ? (
        <div className="status-box empty-catalog">

          <p>No products match your filters.</p>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleResetFilters}
          >
            Clear filters
          </button>

        </div>
      ) : (
        <div className="product-grid">

          {sortedProducts.map((product) => (

            <ProductCard
              key={product.id}
              product={product}
            />

          ))}

        </div>
      )}

    </section>

  );

};


export default ProductsPage;
