import math
from collections import defaultdict
from store.models import Product, UserInteraction

INTERACTION_WEIGHTS = {
    "VIEW": 1.0,
    "CART": 3.0,
    "PURCHASE": 5.0,
}


def compute_cosine_similarity(vec_a, vec_b):
    dot_product = 0.0
    for user_id, weight_a in vec_a.items():
        if user_id in vec_b:
            dot_product += weight_a * vec_b[user_id]

    if dot_product == 0.0:
        return 0.0

    mag_a = 0.0
    for val in vec_a.values():
        mag_a += val * val

    mag_b = 0.0
    for val in vec_b.values():
        mag_b += val * val

    denominator = math.sqrt(mag_a) * math.sqrt(mag_b)
    if denominator == 0.0:
        return 0.0

    return dot_product / denominator


def get_recommendations_for_user(user, limit=5):
    interactions = UserInteraction.objects.all()

    # Build product -> {user_id: total_weight} matrix
    product_vectors = defaultdict(lambda: defaultdict(float))
    user_interacted_products = set()

    for interaction in interactions:
        weight = INTERACTION_WEIGHTS.get(interaction.interaction_type, 1.0)
        product_vectors[interaction.product_id][interaction.user_id] += weight
        if interaction.user_id == user.id:
            user_interacted_products.add(interaction.product_id)

    # Cold-start fallback: if user has no history yet, return top in-stock products
    if not user_interacted_products:
        return (
            Product.objects.select_related("category")
            .filter(stock__gt=0)
            .order_by("-created_at")[:limit]
        )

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

    recommended_ids = []
    for product_id, _ in sorted_candidates[:limit]:
        recommended_ids.append(product_id)

    if recommended_ids:
        products_by_id = Product.objects.select_related("category").in_bulk(
            recommended_ids
        )
        ordered_products = []
        for pid in recommended_ids:
            if pid in products_by_id and products_by_id[pid].stock > 0:
                ordered_products.append(products_by_id[pid])
        if ordered_products:
            return ordered_products

    # Fallback if no similar products were found
    return (
        Product.objects.select_related("category")
        .filter(stock__gt=0)
        .exclude(id__in=user_interacted_products)
        .order_by("-created_at")[:limit]
    )


def get_similar_products(product_id, limit=4):
    import math
    from collections import defaultdict
    from store.models import Product, UserInteraction

    weights = {"VIEW": 1, "CART": 3, "PURCHASE": 5}
    item_vectors = defaultdict(lambda: defaultdict(int))

    for interaction in UserInteraction.objects.all():
        score = weights.get(interaction.interaction_type, 1)
        item_vectors[interaction.product_id][interaction.user_id] += score

    target_vec = item_vectors.get(product_id, {})
    if not target_vec:
        # Fallback: return other in-stock products from the same category
        target = Product.objects.filter(id=product_id).first()
        if not target:
            return Product.objects.none()
        return Product.objects.filter(category=target.category, stock__gt=0).exclude(
            id=product_id
        )[:limit]

    target_mag = math.sqrt(sum(v * v for v in target_vec.values()))
    similarities = []

    for other_id, other_vec in item_vectors.items():
        if other_id == product_id:
            continue
        dot = sum(target_vec[u] * other_vec[u] for u in target_vec if u in other_vec)
        if dot == 0:
            continue
        other_mag = math.sqrt(sum(v * v for v in other_vec.values()))
        score = dot / (target_mag * other_mag)
        similarities.append((score, other_id))

    similarities.sort(reverse=True)
    top_ids = [pid for _, pid in similarities[:limit]]

    products_by_id = Product.objects.filter(id__in=top_ids, stock__gt=0).in_bulk()
    return [products_by_id[pid] for pid in top_ids if pid in products_by_id]
