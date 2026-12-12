
import { Link } from "react-router-dom";


const ProductCard = ({ product }) => {

  const formattedPrice = Number(product.price).toFixed(2);
  const inStock = product.stock > 0;


  return (

    <article className="product-card">

      <Link to={`/products/${product.id}`} className="product-card-media">

        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="product-card-img"
            loading="lazy"
          />
        ) : (
          <div className="product-card-placeholder">
            No Image
          </div>
        )}

      </Link>


      <div className="product-card-body">

        <span className="product-card-category">
          {product.category_name}
        </span>


        <h3 className="product-card-title">

          <Link to={`/products/${product.id}`}>
            {product.name}
          </Link>

        </h3>


        <p className="product-card-desc">
          {product.description}
        </p>


        <div className="product-card-footer">

          <span className="product-card-price">
            ${formattedPrice}
          </span>


          <span
            className={
              inStock
                ? "stock-badge in-stock"
                : "stock-badge out-of-stock"
            }
          >
            {inStock ? `${product.stock} in stock` : "Out of stock"}
          </span>

        </div>


        <Link
          to={`/products/${product.id}`}
          className="btn btn-primary btn-full"
        >
          View Details
        </Link>

      </div>

    </article>

  );

};


export default ProductCard;
