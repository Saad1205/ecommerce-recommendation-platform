import math
from collections import defaultdict
from django.core.cache import cache
from django.db.models import Avg, Count
from store.models import Product, UserInteraction

INTERACTION_WEIGHTS = {
    "VIEW": 1.0,
    "CART": 3.0,
    "PURCHASE": 5.0,
}


def _annotated_products():
    return Product.objects.select_related("category").annotate(
        average_rating=Avg("reviews__rating"),
        review_count=Count("reviews"),
    )


def compute_cosine_similarity(vec_a, vec_b):
    dot_product = 0.0
    for user_id, weight_a in vec_a.items():
        if user_id in vec_b:
            dot_product += weight_a * vec_b[user_id]

    if dot_product == 0.0:
        return 0.0

    mag_a = sum(val * val for val in vec_a.values())
    mag_b = sum(val * val for val in vec_b.values())

    denominator = math.sqrt(mag_a) * math.sqrt(mag_b)
    if denominator == 0.0:
        return 0.0

    return dot_product / denominator


def get_recommendations_for_user(user, limit=5):
    # 1. Check cache first
    cache_key = f"user_recs_{user.id}_{limit}"
    cached_ids = cache.get(cache_key)
    if cached_ids is not None:
        products_by_id = (
            _annotated_products()
            .filter(id__in=cached_ids, stock__gt=0)
            .in_bulk()
        )
        return [products_by_id[pid] for pid in cached_ids if pid in products_by_id]

    interactions = UserInteraction.objects.values_list(
        "user_id", "product_id", "interaction_type"
    )

    # Build product -> {user_id: total_weight} matrix
    product_vectors = defaultdict(lambda: defaultdict(float))
    user_interacted_products = set()

    for user_id, product_id, interaction_type in interactions:
        weight = INTERACTION_WEIGHTS.get(interaction_type, 1.0)
        product_vectors[product_id][user_id] += weight
        if user_id == user.id:
            user_interacted_products.add(product_id)

    # Cold-start fallback: if user has no history yet, return top in-stock products
    if not user_interacted_products:
        result = list(
            _annotated_products()
            .filter(stock__gt=0)
            .order_by("-created_at")[:limit]
        )
        cache.set(cache_key, [p.id for p in result], timeout=300)
        return result

    # Score candidate products using cosine similarity against user's interacted products
    candidate_scores = defaultdict(float)

    for candidate_id, candidate_vec in product_vectors.items():
        if candidate_id in user_interacted_products:
            continue

        for target_id in user_interacted_products:
            target_vec = product_vectors[target_id]
            similarity = compute_cosine_similarity(target_vec, candidate_vec)
            if similarity > 0:
                candidate_scores[candidate_id] += similarity

    # Sort candidate product IDs by highest similarity score
    sorted_candidates = sorted(
        candidate_scores.items(), key=lambda item: item[1], reverse=True
    )
    recommended_ids = [product_id for product_id, _ in sorted_candidates[:limit]]

    if recommended_ids:
        products_by_id = _annotated_products().in_bulk(recommended_ids)
        ordered_products = [
            products_by_id[pid]
            for pid in recommended_ids
            if pid in products_by_id and products_by_id[pid].stock > 0
        ]
        if ordered_products:
            # 2. Save to cache for 5 minutes (300 seconds)
            cache.set(cache_key, [p.id for p in ordered_products], timeout=300)
            return ordered_products

    # Fallback if no similar products were found
    result = list(
        _annotated_products()
        .filter(stock__gt=0)
        .exclude(id__in=user_interacted_products)
        .order_by("-created_at")[:limit]
    )
    cache.set(cache_key, [p.id for p in result], timeout=300)
    return result


def get_similar_products(product_id, limit=4):
    # 1. Check cache first
    cache_key = f"similar_products_{product_id}_{limit}"
    cached_ids = cache.get(cache_key)
    if cached_ids is not None:
        products_by_id = (
            _annotated_products()
            .filter(id__in=cached_ids, stock__gt=0)
            .in_bulk()
        )
        return [products_by_id[pid] for pid in cached_ids if pid in products_by_id]

    item_vectors = defaultdict(lambda: defaultdict(float))

    for user_id, pid, interaction_type in UserInteraction.objects.values_list(
        "user_id", "product_id", "interaction_type"
    ):
        score = INTERACTION_WEIGHTS.get(interaction_type, 1.0)
        item_vectors[pid][user_id] += score

    target_vec = item_vectors.get(product_id, {})
    if not target_vec:
        # Fallback: return other in-stock products from the same category
        target = Product.objects.filter(id=product_id).first()
        if not target:
            return []
        result = list(
            _annotated_products()
            .filter(category=target.category, stock__gt=0)
            .exclude(id=product_id)[:limit]
        )
        cache.set(cache_key, [p.id for p in result], timeout=300)
        return result

    similarities = []
    for other_id, other_vec in item_vectors.items():
        if other_id == product_id:
            continue
        score = compute_cosine_similarity(target_vec, other_vec)
        if score > 0:
            similarities.append((score, other_id))

    similarities.sort(reverse=True)
    top_ids = [pid for _, pid in similarities[:limit]]

    products_by_id = (
        _annotated_products()
        .filter(id__in=top_ids, stock__gt=0)
        .in_bulk()
    )
    result = [products_by_id[pid] for pid in top_ids if pid in products_by_id]

    # 2. Save to cache for 5 minutes (300 seconds)
    cache.set(cache_key, [p.id for p in result], timeout=300)
    return result
