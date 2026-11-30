from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_health_endpoint():
    resp = client.get("/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["success"] is True
    assert body["data"]["service"] == "manhco-python-backend"


def test_recommend_complete_design():
    resp = client.post(
        "/api/ai/recommend",
        json={
            "prompt": "Trang trí quán trà Thái Nguyên phong cách mộc mạc",
            "widthCm": 60,
            "heightCm": 90,
            "trainingExamples": [],
            "artworks": [
                {"code": "DOI_CHE_THAI_NGUYEN", "label": "Đồi chè Thái Nguyên"},
                {"code": "BE_CUOI_RONG", "label": "Bé cưỡi rồng dân gian"},
            ],
        },
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["success"] is True
    assert body["data"]["scenicArtworkCode"] == "DOI_CHE_THAI_NGUYEN"
    assert body["data"]["text"]


def test_slat_metrics():
    resp = client.post(
        "/api/production/slat-metrics",
        json={"widthCm": 60, "heightCm": 90, "hasScenicArt": True, "motifCount": 1, "hasText": True},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["success"] is True
    assert body["data"]["slatCount"] > 200
    assert body["data"]["cordColumns"] >= 3
