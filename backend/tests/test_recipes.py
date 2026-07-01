from .conftest import make_recipe_payload

DEV_A = {"X-Device-Id": "device-a"}
DEV_B = {"X-Device-Id": "device-b"}


def test_missing_device_header_returns_400(client):
    resp = client.get("/api/v1/recipes")
    assert resp.status_code == 400
    assert "X-Device-Id" in resp.json()["detail"]


def test_create_and_get_recipe(client):
    resp = client.post("/api/v1/recipes", json=make_recipe_payload(), headers=DEV_A)
    assert resp.status_code == 201
    body = resp.json()
    assert body["title"] == "Salmon Sauce"
    assert len(body["ingredients"]) == 2
    assert [s["position"] for s in body["steps"]] == [1, 2]
    assert body["rating"] is None

    rid = body["id"]
    detail = client.get(f"/api/v1/recipes/{rid}", headers=DEV_A)
    assert detail.status_code == 200
    assert detail.json()["title"] == "Salmon Sauce"


def test_validation_requires_ingredient_and_step(client):
    bad = make_recipe_payload(ingredients=[], steps=[])
    resp = client.post("/api/v1/recipes", json=bad, headers=DEV_A)
    assert resp.status_code == 422


def test_device_isolation(client):
    created = client.post(
        "/api/v1/recipes", json=make_recipe_payload(), headers=DEV_A
    ).json()
    rid = created["id"]

    # Device B cannot list device A's recipes.
    assert client.get("/api/v1/recipes", headers=DEV_B).json() == []
    # Device B cannot fetch device A's recipe.
    assert client.get(f"/api/v1/recipes/{rid}", headers=DEV_B).status_code == 404
    # Device B cannot delete device A's recipe.
    assert client.delete(f"/api/v1/recipes/{rid}", headers=DEV_B).status_code == 404
    # ...and device A still has it.
    assert len(client.get("/api/v1/recipes", headers=DEV_A).json()) == 1


def test_filter_by_category_and_search(client):
    client.post("/api/v1/recipes", json=make_recipe_payload(title="Salmon Sauce", category="dinner"), headers=DEV_A)
    client.post("/api/v1/recipes", json=make_recipe_payload(title="Blueberry Pancakes", category="breakfast"), headers=DEV_A)

    dinner = client.get("/api/v1/recipes?category=dinner", headers=DEV_A).json()
    assert len(dinner) == 1 and dinner[0]["title"] == "Salmon Sauce"

    found = client.get("/api/v1/recipes?search=pancake", headers=DEV_A).json()
    assert len(found) == 1 and found[0]["title"] == "Blueberry Pancakes"


def test_update_and_delete(client):
    rid = client.post("/api/v1/recipes", json=make_recipe_payload(), headers=DEV_A).json()["id"]

    upd = make_recipe_payload(title="Updated", servings=4, ingredients=[{"name": "X", "amount": "1"}], steps=[{"instruction": "Do X"}])
    resp = client.put(f"/api/v1/recipes/{rid}", json=upd, headers=DEV_A)
    assert resp.status_code == 200
    body = resp.json()
    assert body["title"] == "Updated"
    assert body["servings"] == 4
    assert len(body["ingredients"]) == 1
    assert len(body["steps"]) == 1

    assert client.delete(f"/api/v1/recipes/{rid}", headers=DEV_A).status_code == 204
    assert client.get(f"/api/v1/recipes/{rid}", headers=DEV_A).status_code == 404
