from tests.test_photo import photo

PHOTO = {"photo": photo(800, 600)}


def test_login(new_user):
    browser = new_user("Asha@example.com")
    assert browser.get("/api/me").json() == {"email": "asha@example.com", "canAddPhotos": True}

    browser.post("/api/logout")
    assert browser.get("/api/projects").status_code == 401
    assert browser.post("/api/projects", files=PHOTO).status_code == 401
    assert browser.post("/api/login", json={"email": "asha@example.com", "password": "wrong password"}).status_code == 401
    assert browser.post("/api/login", json={"email": "asha@example.com", "password": "long enough"}).status_code == 200


def test_too_many_logins_are_stopped(new_user):
    browser = new_user("asha@example.com")
    wrong = {"email": "asha@example.com", "password": "wrong password"}
    assert [browser.post("/api/login", json=wrong).status_code for _ in range(11)] == [401] * 10 + [429]


def test_save_and_reopen(new_user):
    browser = new_user("asha@example.com")
    project = browser.post("/api/projects", files=PHOTO).json()
    url = f"/api/projects/{project['id']}"

    project["design"]["choices"] = {"wall": {"material": "paint", "color": "#ffffff"}}
    saved = browser.put(url, json={"name": "Blue plan", "design": project["design"]}).json()
    reopened = browser.get(url).json()

    assert saved["grandTotal"] == 5692
    assert (reopened["name"], reopened["design"], reopened["estimate"]) == ("Blue plan", project["design"], saved)
    assert browser.get("/api/projects").json()[0]["total"] == 5692


def test_other_users_cannot_touch_a_project(new_user):
    project = new_user("asha@example.com").post("/api/projects", files=PHOTO).json()
    url = f"/api/projects/{project['id']}"
    other = new_user("ravi@example.com")

    assert other.get("/api/projects").json() == []
    assert other.get(url).status_code == 404
    assert other.put(url, json={"name": "Mine", "design": project["design"]}).status_code == 404
    assert other.post(f"{url}/copy").status_code == 404
    assert other.delete(url).status_code == 404


def test_photo_is_deleted_with_the_last_copy(new_user, photos):
    browser = new_user("asha@example.com")
    first = browser.post("/api/projects", files=PHOTO).json()["id"]
    browser.post(f"/api/projects/{first}/copy")

    browser.delete(f"/api/projects/{first}")
    assert len(photos) == 1
    copy = browser.get("/api/projects").json()[0]["id"]
    browser.delete(f"/api/projects/{copy}")
    assert len(photos) == 0


def test_only_invited_accounts_can_add_photos(new_user):
    assert new_user("demo@example.com").post("/api/projects", files=PHOTO).status_code == 201

    guest = new_user("ravi@example.com")
    assert guest.get("/api/me").json()["canAddPhotos"] is False
    assert guest.post("/api/projects", files=PHOTO).status_code == 403


def test_daily_photo_limit(new_user):
    browser = new_user("asha@example.com")
    assert [browser.post("/api/projects", files=PHOTO).status_code for _ in range(51)] == [201] * 50 + [429]
