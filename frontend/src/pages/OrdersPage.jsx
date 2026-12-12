
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getOrders } from "../api/store";


const OrdersPage = () => {

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  useEffect(() => {
    document.title = "Order History — ShopSmart";
  }, []);


  // Load the logged-in user's past orders

  useEffect(() => {

    const loadOrders = async () => {

      setLoading(true);
      setError("");

      try {

        const data = await getOrders();
        setOrders(data);

      } catch {

        setError("Could not load your orders. Please try again.");

      } finally {

        setLoading(false);

      }

    };


    loadOrders();

  }, []);


  if (loading) {
    return (
      <div className="status-box">
        Loading your order history...
      </div>
    );
  }


  return (

    <section className="orders-page">

      <div className="catalog-header">

        <div>

          <h1>Order History</h1>

          <p className="catalog-subtitle">
            View your past purchases and itemized receipts.
          </p>

        </div>


        <span className="catalog-count">
          {orders.length} {orders.length === 1 ? "order" : "orders"}
        </span>

      </div>


      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}


      {orders.length === 0 ? (
        <div className="status-box empty-catalog">

          <p>You have not placed any orders yet.</p>

          <Link to="/products" className="btn btn-primary">
            Start Shopping
          </Link>

        </div>
      ) : (
        <div className="orders-list">

          {orders.map((order) => {

            const orderDate = new Date(order.created_at).toLocaleDateString(
              undefined,
              {
                year: "numeric",
                month: "short",
                day: "numeric"
              }
            );

            return (

              <article key={order.id} className="order-card">


                {/* Order Header */}

                <div className="order-header">

                  <div>

                    <h2>Order #{order.id}</h2>

                    <p className="order-date">
                      Placed on {orderDate}
                    </p>

                  </div>


                  <div className="order-header-right">

                    <span className="order-status">
                      {order.status}
                    </span>

                    <span className="order-total">
                      ${Number(order.total_amount).toFixed(2)}
                    </span>

                  </div>

                </div>


                {/* Order Items */}

                <div className="order-items">

                  {(order.items || []).map((item) => (

                    <div key={item.id} className="order-item-row">

                      <Link
                        to={`/products/${item.product}`}
                        className="order-item-name"
                      >
                        {item.product_name}
                      </Link>


                      <span className="order-item-meta">
                        Qty: {item.quantity} &times; $
                        {Number(item.price_at_purchase).toFixed(2)}
                      </span>

                    </div>

                  ))}

                </div>

              </article>

            );

          })}

        </div>
      )}

    </section>

  );

};


export default OrdersPage;
