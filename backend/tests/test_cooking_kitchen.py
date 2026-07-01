from .conftest import make_recipe_payload

DEV_A = {"X-Device-Id": "device-a"}
DEV_B = {"X-Device-Id": "device-b"}


def _create(client, **overrides):
    return client.post(
        "/api/v1/recipes", json=make_recipe_payload(**overrides), headers=DEV_A
    ).json()


def test_cook_and_rate_flow(client):
    rid = _create(client)["id"]

    cook = client.post(f"/api/v1/recipes/{rid}/cook", headers=DEV_A)
    assert cook.status_code == 201
    log_id = cook.json()["log_id"]

    rate = client.post(f"/api/v1/cook-logs/{log_id}/rate", json={"rating": 5}, headers=DEV_A)
    assert rate.status_code == 200
    assert rate.json()["rating"] == 5

    # Rating shows up on the recipe detail and list.
    detail = client.get(f"/api/v1/recipes/{rid}", headers=DEV_A).json()
    assert detail["rating"] == 5
    listed = client.get("/api/v1/recipes", headers=DEV_A).json()
    assert listed[0]["rating"] == 5


def test_rate_rejects_out_of_range(client):
    rid = _create(client)["id"]
    log_id = client.post(f"/api/v1/recipes/{rid}/cook", headers=DEV_A).json()["log_id"]
    assert client.post(f"/api/v1/cook-logs/{log_id}/rate", json={"rating": 9}, headers=DEV_A).status_code == 422


def test_cook_log_isolation(client):
    rid = _create(client)["id"]
    log_id = client.post(f"/api/v1/recipes/{rid}/cook", headers=DEV_A).json()["log_id"]
    # Device B cannot rate device A's cook log.
    assert client.post(f"/api/v1/cook-logs/{log_id}/rate", json={"rating": 3}, headers=DEV_B).status_code == 404


def test_kitchen_summary_empty(client):
    summary = client.get("/api/v1/kitchen/summary", headers=DEV_A).json()
    assert summary["total_recipes"] == 0
    assert summary["recipes_cooked"] == 0
    assert summary["favorite_category"] is None
    assert summary["average_rating"] is None
    assert summary["category_distribution"] == []


def test_kitchen_summary_aggregates(client):
    _create(client, title="B1", category="breakfast")
    _create(client, title="B2", category="breakfast")
    _create(client, title="D1", category="dinner")
    _create(client, title="L1", category="lunch")

    summary = client.get("/api/v1/kitchen/summary", headers=DEV_A).json()
    assert summary["total_recipes"] == 4
    assert summary["favorite_category"] == "breakfast"
    # distribution sorted descending by count; breakfast (2) first.
    dist = summary["category_distribution"]
    assert dist[0] == {"category": "breakfast", "count": 2}
    counts = {d["category"]: d["count"] for d in dist}
    assert counts == {"breakfast": 2, "dinner": 1, "lunch": 1}


def test_kitchen_average_rating_rounding(client):
    rid = _create(client)["id"]
    for r in (4, 5):  # avg 4.5
        log_id = client.post(f"/api/v1/recipes/{rid}/cook", headers=DEV_A).json()["log_id"]
        client.post(f"/api/v1/cook-logs/{log_id}/rate", json={"rating": r}, headers=DEV_A)

    summary = client.get("/api/v1/kitchen/summary", headers=DEV_A).json()
    assert summary["recipes_cooked"] == 2
    assert summary["average_rating"] == 4.5


def test_kitchen_ratings_latest_per_recipe(client):
    rid = _create(client, title="Salmon")["id"]
    # First rating 3, then a newer rating 5 -> latest wins.
    l1 = client.post(f"/api/v1/recipes/{rid}/cook", headers=DEV_A).json()["log_id"]
    client.post(f"/api/v1/cook-logs/{l1}/rate", json={"rating": 3}, headers=DEV_A)
    l2 = client.post(f"/api/v1/recipes/{rid}/cook", headers=DEV_A).json()["log_id"]
    client.post(f"/api/v1/cook-logs/{l2}/rate", json={"rating": 5}, headers=DEV_A)

    rows = client.get("/api/v1/kitchen/ratings", headers=DEV_A).json()
    assert len(rows) == 1
    assert rows[0]["recipe_id"] == rid
    assert rows[0]["rating"] == 5
