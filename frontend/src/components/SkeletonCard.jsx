
const SkeletonCard = () => {

  return (

    <div className="skeleton-card" aria-hidden="true">

      <div className="skeleton-media shimmer" />

      <div className="skeleton-body">

        <div className="skeleton-line skeleton-title shimmer" />
        <div className="skeleton-line skeleton-text shimmer" />
        <div className="skeleton-line skeleton-text short shimmer" />

        <div className="skeleton-footer">
          <div className="skeleton-line skeleton-price shimmer" />
          <div className="skeleton-line skeleton-rating shimmer" />
        </div>

        <div className="skeleton-btn shimmer" />

      </div>

    </div>

  );

};


export default SkeletonCard;
