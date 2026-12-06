"""
Mành Cọ Phygital Đồng Thịnh — Python FastAPI Intelligence, Vision & SMTP Service.
Handles complete blind design recommendation ranking, Multimodal Gemini Chat,
server-side ink-artwork transparent line-art extraction (Pillow + NumPy),
real Gmail SMTP dispatch, and slat weaving metrics.
"""

from __future__ import annotations

import base64
import io
import json
import logging
import math
import os
import re
import smtplib
import ssl
import unicodedata
import uuid
from contextlib import asynccontextmanager
from email.message import EmailMessage
from typing import Any

import httpx
import numpy as np
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from PIL import Image
from pydantic import BaseModel, Field

logger = logging.getLogger("manhco.backend")

DEFAULT_SEED_EXAMPLES: list[dict[str, Any]] = [
    {
        "slug": "phong-tra-thien-moc",
        "category": "DESIGN_RECOMMENDATION",
        "title": "Phòng trà thiền mộc nhìn ra vườn",
        "user_prompt": "Phòng trà thiền mộc nhìn ra vườn chè, thích nhẹ nhàng tinh tế",
        "cultural_notes": "Nan xanh cọ non phối tranh đồi chè Định Hóa, thư pháp An Nhiên.",
        "ideal_output": {
            "sizeCode": "WALL_40_60",
            "widthCm": 60,
            "heightCm": 90,
            "baseColor": "YOUNG_PALM",
            "bandColor": "GOLD_HIGHLIGHT",
            "bandStyle": "center",
            "woodRail": "DARK_WOOD",
            "scenicArtworkCode": "DOI_CHE_THAI_NGUYEN",
            "scenicOpacity": 0.9,
            "motifCode": "DOI_CHE_DINH_HOA",
            "motifColor": "#2D1F16",
            "text": "An Nhiên",
            "fontId": "charm",
            "inkColor": "#2D1F16",
            "attachments": ["hemp_rope_hanger", "wooden_qr_tag"],
            "rationale": "Nan xanh cọ non dịu mắt kết hợp tranh Đồi Chè Thái Nguyên và chữ thư pháp An Nhiên tạo không gian thiền trà thanh tịnh.",
        },
    },
    {
        "slug": "homestay-nha-san-tay-nung",
        "category": "DESIGN_RECOMMENDATION",
        "title": "Homestay nhà sàn Thái Nguyên sắc chàm Tày Nùng",
        "user_prompt": "Homestay nhà sàn Thái Nguyên sắc chàm Tày Nùng ấm cúng",
        "cultural_notes": "Sắc chàm thảo mộc và đàn Tính hoa ban rừng Việt Bắc.",
        "ideal_output": {
            "sizeCode": "BLIND_80_120",
            "widthCm": 80,
            "heightCm": 120,
            "baseColor": "INDIGO_HERBAL",
            "bandColor": "GOLD_HIGHLIGHT",
            "bandStyle": "double",
            "woodRail": "INDIGO_PAINT",
            "scenicArtworkCode": "DAN_TINH_HOA_BAN",
            "scenicOpacity": 0.88,
            "motifCode": "DAN_TINH_NHA_SAN",
            "motifColor": "#F4F1EA",
            "text": "Hát Then",
            "fontId": "dancing",
            "inkColor": "#F4EFE6",
            "attachments": ["hemp_rope_hanger", "wooden_qr_tag"],
            "rationale": "Nền nan nhuộm chàm thảo mộc tôn lên nét vẽ Đàn Tính Hoa Ban và họa tiết nhà sàn Tày Nùng.",
        },
    },
    {
        "slug": "tu-duong-trang-nghiem-hoa-sen",
        "category": "DESIGN_RECOMMENDATION",
        "title": "Từ đường trang nghiêm sơn nâu gụ hoa sen",
        "user_prompt": "Từ đường trang nghiêm sơn nâu gụ hoa sen cổ kính",
        "cultural_notes": "Nâu gụ trầm trang nghiêm, hạc sen và chữ Bình An.",
        "ideal_output": {
            "sizeCode": "BLIND_80_120",
            "widthCm": 80,
            "heightCm": 120,
            "baseColor": "RED_CEDAR_PAINTED",
            "bandColor": "GOLD_HIGHLIGHT",
            "bandStyle": "none",
            "woodRail": "DARK_WOOD",
            "scenicArtworkCode": "TUNG_HAC_DAM_SEN",
            "scenicOpacity": 0.88,
            "motifCode": "THO_CAM_HOA_SEN",
            "motifColor": "#F4F1EA",
            "text": "Bình An",
            "fontId": "charm",
            "inkColor": "#F4F1EA",
            "attachments": ["hemp_rope_hanger", "wooden_qr_tag"],
            "rationale": "Sắc nâu gụ trầm kết hợp đôi hạc đầm sen và chữ thư pháp Bình An giữ trọn vẻ tôn nghiêm từ đường.",
        },
    },
    {
        "slug": "trung-thu-tet-be-cuoi-rong",
        "category": "DESIGN_RECOMMENDATION",
        "title": "Quà tặng dân gian Bé Cưỡi Rồng đón lộc",
        "user_prompt": "Quà tặng Tết Trung Thu tranh dân gian rồng may mắn",
        "cultural_notes": "Tranh dân gian Bé Cưỡi Rồng phối Trống Đồng Đông Sơn.",
        "ideal_output": {
            "sizeCode": "WALL_40_60",
            "widthCm": 40,
            "heightCm": 60,
            "baseColor": "NATURAL_STRAW",
            "bandColor": "RED_CEDAR_PAINTED",
            "bandStyle": "double",
            "woodRail": "DARK_WOOD",
            "scenicArtworkCode": "BE_CUOI_RONG",
            "scenicOpacity": 0.92,
            "motifCode": "TRONG_DONG_DONG_SON",
            "motifColor": "#8B261D",
            "text": "Cát Tường",
            "fontId": "charm",
            "inkColor": "#9B3528",
            "attachments": ["hemp_rope_hanger", "wooden_qr_tag"],
            "rationale": "Nền nan rơm mộc làm nổi bật tranh dân gian Bé Cưỡi Rồng, triện Trống Đồng và chữ đỏ son Cát Tường.",
        },
    },
    {
        "slug": "quan-ca-phe-son-thuy-dinh-hoa",
        "category": "DESIGN_RECOMMENDATION",
        "title": "Quán cà phê mộc sơn thủy Định Hóa",
        "user_prompt": "Quán cà phê phong cách mộc mạc tre nứa sơn thủy hữu tình",
        "cultural_notes": "Thủy mặc Định Hóa trên nền rơm vàng nắng.",
        "ideal_output": {
            "sizeCode": "WALL_40_60",
            "widthCm": 60,
            "heightCm": 90,
            "baseColor": "NATURAL_STRAW",
            "bandColor": "GOLD_HIGHLIGHT",
            "bandStyle": "double",
            "woodRail": "GOLDEN_BAMBOO",
            "scenicArtworkCode": "SON_THUY_DINH_HOA",
            "scenicOpacity": 0.9,
            "motifCode": "CANH_TRUC_QUAN_TU",
            "motifColor": "#2D1F16",
            "text": "Tâm Tĩnh",
            "fontId": "playfair",
            "inkColor": "#2D1F16",
            "attachments": ["hemp_rope_hanger", "wooden_qr_tag"],
            "rationale": "Tranh Sơn Thủy Định Hóa phối cành trúc quân tử trên nan rơm tự nhiên tạo điểm nhấn nghệ thuật cho quán cà phê.",
        },
    },
]


def _clean_pg_url() -> str | None:
    db_url = os.getenv("DATABASE_URL", "").strip()
    if not db_url:
        return None
    cleaned = re.sub(r"[?&](schema|pgbouncer|connection_limit)=[^&]*", "", db_url)
    return cleaned.rstrip("?&")


def _ensure_ai_tables_and_seed() -> None:
    clean_url = _clean_pg_url()
    if not clean_url:
        return
    try:
        import psycopg

        with psycopg.connect(clean_url, connect_timeout=4) as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    CREATE TABLE IF NOT EXISTS ai_training_examples (
                        id TEXT PRIMARY KEY,
                        slug TEXT UNIQUE NOT NULL,
                        category TEXT NOT NULL DEFAULT 'DESIGN_RECOMMENDATION',
                        title TEXT NOT NULL,
                        user_prompt TEXT NOT NULL,
                        ideal_output_json JSONB NOT NULL,
                        cultural_notes TEXT,
                        quality_score INTEGER NOT NULL DEFAULT 5,
                        positive_votes INTEGER NOT NULL DEFAULT 0,
                        negative_votes INTEGER NOT NULL DEFAULT 0,
                        is_active BOOLEAN NOT NULL DEFAULT TRUE,
                        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                    );
                    """
                )
                cur.execute(
                    """
                    CREATE TABLE IF NOT EXISTS ai_generation_logs (
                        id TEXT PRIMARY KEY,
                        task_type TEXT NOT NULL,
                        prompt_text TEXT NOT NULL,
                        output_json JSONB NOT NULL,
                        model_used TEXT NOT NULL,
                        feedback_score INTEGER,
                        applied_to_studio BOOLEAN NOT NULL DEFAULT FALSE,
                        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                    );
                    """
                )
                cur.execute("SELECT COUNT(*) FROM ai_training_examples;")
                count = cur.fetchone()[0]
                if count == 0:
                    for ex in DEFAULT_SEED_EXAMPLES:
                        cur.execute(
                            """
                            INSERT INTO ai_training_examples (
                                id, slug, category, title, user_prompt, ideal_output_json,
                                cultural_notes, quality_score, is_active, created_at, updated_at
                            )
                            VALUES (%s, %s, %s, %s, %s, %s::jsonb, %s, 5, TRUE, NOW(), NOW())
                            ON CONFLICT (slug) DO NOTHING;
                            """,
                            (
                                str(uuid.uuid4()),
                                ex["slug"],
                                ex["category"],
                                ex["title"],
                                ex["user_prompt"],
                                json.dumps(ex["ideal_output"], ensure_ascii=False),
                                ex["cultural_notes"],
                            ),
                        )
            conn.commit()
    except Exception as exc:
        logger.warning("SQL AI auto-init skipped: %s", exc)


def _fetch_db_examples(limit: int = 20) -> list[TrainingExampleInput]:
    clean_url = _clean_pg_url()
    if not clean_url:
        return []
    try:
        import psycopg

        with psycopg.connect(clean_url, connect_timeout=3) as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    SELECT user_prompt, ideal_output_json, quality_score
                    FROM ai_training_examples
                    WHERE is_active = TRUE
                    ORDER BY quality_score DESC, positive_votes DESC, updated_at DESC
                    LIMIT %s;
                    """,
                    (limit,),
                )
                rows = cur.fetchall()
                return [
                    TrainingExampleInput(
                        promptInput=row[0] or "",
                        idealOutputJson=row[1] if isinstance(row[1], dict) else {},
                        score=int(row[2] or 5),
                    )
                    for row in rows
                ]
    except Exception:
        return []


def _log_ai_generation(task_type: str, prompt_text: str, output_json: dict[str, Any], model_used: str) -> None:
    clean_url = _clean_pg_url()
    if not clean_url:
        return
    try:
        import psycopg

        with psycopg.connect(clean_url, connect_timeout=2) as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    INSERT INTO ai_generation_logs (id, task_type, prompt_text, used_example_ids, output_json, model_used, created_at)
                    VALUES (%s, %s, %s, '[]'::jsonb, %s::jsonb, %s, NOW());
                    """,
                    (
                        str(uuid.uuid4()),
                        task_type,
                        prompt_text[:500],
                        json.dumps(output_json, ensure_ascii=False),
                        model_used,
                    ),
                )
            conn.commit()
    except Exception:
        pass


@asynccontextmanager
async def lifespan(_app: FastAPI):
    _ensure_ai_tables_and_seed()
    yield


app = FastAPI(title="Manh Co Dong Thinh Python Service", version="1.2.0", lifespan=lifespan)


@app.middleware("http")
async def verify_internal_api_key(request: Request, call_next):
    expected = os.getenv("INTERNAL_API_KEY", "").strip()
    if expected and request.url.path.startswith("/api/"):
        provided = request.headers.get("X-Internal-Key", "").strip()
        if provided != expected:
            return JSONResponse(
                status_code=401,
                content=fail("UNAUTHORIZED_INTERNAL", "Missing or invalid X-Internal-Key."),
            )
    return await call_next(request)


def ok(data: Any) -> dict[str, Any]:
    return {"success": True, "data": data, "error": None}


def fail(code: str, message: str) -> dict[str, Any]:
    return {"success": False, "data": None, "error": {"code": code, "message": message}}


class TrainingExampleInput(BaseModel):
    promptInput: str = ""
    idealOutputJson: dict[str, Any] = Field(default_factory=dict)
    score: int = 5


class ArtworkCatalogItem(BaseModel):
    code: str
    label: str
    description: str = ""


class RecommendRequest(BaseModel):
    prompt: str = Field(..., min_length=2, max_length=500)
    widthCm: int = Field(default=60, ge=20, le=200)
    heightCm: int = Field(default=90, ge=20, le=250)
    trainingExamples: list[TrainingExampleInput] = Field(default_factory=list)
    artworks: list[ArtworkCatalogItem] = Field(default_factory=list)


class ChatTurn(BaseModel):
    role: str = "user"
    content: str = ""


class AiChatRequest(BaseModel):
    messages: list[ChatTurn] = Field(..., min_length=1)
    imageBase64: str | None = None
    widthCm: int = Field(default=60, ge=20, le=200)
    heightCm: int = Field(default=90, ge=20, le=250)
    trainingExamples: list[TrainingExampleInput] = Field(default_factory=list)
    artworks: list[ArtworkCatalogItem] = Field(default_factory=list)


class LineArtRequest(BaseModel):
    imageBase64: str = Field(..., min_length=32)
    threshold: int = Field(default=236, ge=150, le=252)
    maxDim: int = Field(default=1200, ge=256, le=2400)


class SlatMetricsRequest(BaseModel):
    widthCm: int = Field(..., ge=20, le=200)
    heightCm: int = Field(..., ge=20, le=250)
    hasScenicArt: bool = False
    motifCount: int = 0
    hasText: bool = False


class SendEmailRequest(BaseModel):
    to: str
    subject: str
    textBody: str
    htmlBody: str | None = None
    smtpHost: str = "smtp.gmail.com"
    smtpPort: int = 587
    smtpUser: str = ""
    smtpPass: str = ""


def _strip_accents(text: str) -> str:
    nfd = unicodedata.normalize("NFD", text.lower())
    return "".join(ch for ch in nfd if unicodedata.category(ch) != "Mn").replace("đ", "d")


def _tokenize(text: str) -> set[str]:
    ascii_text = _strip_accents(text)
    cleaned = re.sub(r"[^a-z0-9\s]", " ", ascii_text)
    return {tok for tok in cleaned.split() if len(tok) >= 2}


def _score_similarity(prompt_tokens: set[str], target_text: str) -> float:
    target_tokens = _tokenize(target_text)
    if not prompt_tokens or not target_tokens:
        return 0.0
    overlap = len(prompt_tokens & target_tokens)
    return overlap / math.sqrt(len(prompt_tokens) * len(target_tokens))


def _default_complete_preset(prompt: str, artworks: list[ArtworkCatalogItem]) -> dict[str, Any]:
    q = _strip_accents(prompt)
    codes = {a.code for a in artworks}

    scenic_code: str | None = (
        "SON_THUY_DINH_HOA"
        if "SON_THUY_DINH_HOA" in codes
        else (artworks[0].code if artworks else None)
    )
    text = "An Nhiên"
    base_color = "NATURAL_STRAW"
    band_color = "GOLD_HIGHLIGHT"
    band_style = "double"
    wood_rail = "DARK_WOOD"
    font_id = "charm"
    ink_color = "#8B261D"
    motif_code: str | None = "HOA_SEN_THANH_CAO"
    rationale = "Phối sẵn bức mành thủy mặc hoàn chỉnh: nền nan cọ rơm mộc tôn đường nét tranh, đi kèm thư pháp trầm ấm và triện đỏ thủ công."

    if any(k in q for k in ("rong", "dan gian", "dong ho", "tet", "trung thu", "phong thuy", "may man")):
        if "BE_CUOI_RONG" in codes:
            scenic_code = "BE_CUOI_RONG"
        base_color = "NATURAL_STRAW"
        band_color = "RED_CEDAR_PAINTED"
        band_style = "double"
        text = "Cát Tường"
        ink_color = "#9B3528"
        motif_code = "TRONG_DONG_DONG_SON"
        rationale = "Mẫu hoàn chỉnh lấy cảm hứng tranh dân gian Bé Cưỡi Rồng phối họa tiết Trống Đồng & thư pháp Cát Tường đón lộc."
    elif any(k in q for k in ("che", "tra", "cafe", "ca phe", "tiem", "homestay", "thai nguyen")):
        if "DOI_CHE_THAI_NGUYEN" in codes:
            scenic_code = "DOI_CHE_THAI_NGUYEN"
        base_color = "YOUNG_PALM"
        band_color = "GOLD_HIGHLIGHT"
        band_style = "center"
        text = "Hương Chè"
        ink_color = "#2D1F16"
        motif_code = "DOI_CHE_DINH_HOA"
        rationale = "Mẫu hoàn chỉnh cho quán trà & homestay: nan xanh cọ non phối tranh đồi chè Thái Nguyên cùng chữ thư pháp mộc mạc."
    elif any(k in q for k in ("tay", "nung", "dan tinh", "le hoi", "hoa ban", "van hoa")):
        if "DAN_TINH_HOA_BAN" in codes:
            scenic_code = "DAN_TINH_HOA_BAN"
        base_color = "INDIGO_HERBAL"
        band_color = "GOLD_HIGHLIGHT"
        band_style = "double"
        wood_rail = "INDIGO_PAINT"
        text = "Hát Then"
        font_id = "dancing"
        ink_color = "#F4EFE6"
        motif_code = "DAN_TINH_NHA_SAN"
        rationale = "Mẫu bản sắc Tày - Nùng: nền nan nhuộm chàm thảo mộc kết hợp tranh Đàn Tính Hoa Ban và chữ sáng tương phản."
    elif any(k in q for k in ("hac", "sen", "tho", "nau", "gu", "phong khach", "mung tho")):
        if "TUNG_HAC_DAM_SEN" in codes:
            scenic_code = "TUNG_HAC_DAM_SEN"
        is_red_cedar = any(k in q for k in ("tho", "nau", "gu"))
        base_color = "RED_CEDAR_PAINTED" if is_red_cedar else "NATURAL_STRAW"
        band_color = "GOLD_HIGHLIGHT"
        band_style = "none" if is_red_cedar else "double"
        text = "Bình An" if is_red_cedar else "Phúc Lộc"
        font_id = "charm" if is_red_cedar else "playfair"
        ink_color = "#F4F1EA" if is_red_cedar else "#8B261D"
        motif_code = "THO_CAM_HOA_SEN" if is_red_cedar else "HOA_SEN_THANH_CAO"
        rationale = "Mẫu phòng khách & phòng thờ cổ điển kết hợp tranh Tùng Hạc Đầm Sen và chữ thư pháp trang nghiêm."

    return {
        "sizeCode": "WALL_40_60",
        "widthCm": 60,
        "heightCm": 90,
        "baseColor": base_color,
        "bandColor": band_color,
        "bandStyle": band_style,
        "woodRail": wood_rail,
        "scenicArtworkCode": scenic_code,
        "scenicOpacity": 0.9,
        "motifCode": motif_code,
        "motifColor": "#F4F1EA" if base_color in ("RED_CEDAR_PAINTED", "INDIGO_HERBAL") else "#2D1F16",
        "text": text,
        "fontId": font_id,
        "inkColor": ink_color,
        "attachments": ["hemp_rope_hanger", "wooden_qr_tag"],
        "rationale": rationale,
        "engine": "python-craft-ranker",
    }


def _analyze_room_image_tone(image_base64: str) -> str:
    raw = image_base64.split(",", 1)[1] if "," in image_base64 and image_base64.startswith("data:") else image_base64
    try:
        with Image.open(io.BytesIO(base64.b64decode(raw))) as img:
            rgb = img.convert("RGB").resize((48, 48))
            arr = np.array(rgb, dtype=np.float32)
            mean_rgb = arr.mean(axis=(0, 1))
            luma = float(0.299 * mean_rgb[0] + 0.587 * mean_rgb[1] + 0.114 * mean_rgb[2])
            if luma < 110:
                return "Ảnh không gian có tông trầm tối -> nên chọn nền nan rơm sáng (NATURAL_STRAW) kết hợp dải vàng nắng để làm nổi tấm mành."
            if mean_rgb[1] > mean_rgb[0] + 8:
                return "Ảnh không gian có sắc xanh thiên nhiên -> hợp với nan xanh cọ non (YOUNG_PALM) hoặc nền thủy mặc Đồi Chè."
            return "Ảnh không gian sáng ấm -> dễ phối cùng nan cọ rơm mộc hoặc gỗ gụ nâu trầm."
    except Exception:
        return ""


@app.get("/health")
def health() -> dict[str, Any]:
    db_ok = False
    ai_examples_count = 0
    clean_url = _clean_pg_url()
    if clean_url:
        try:
            import psycopg

            with psycopg.connect(clean_url, connect_timeout=2) as conn:
                with conn.cursor() as cur:
                    cur.execute("SELECT 1")
                    cur.fetchone()
                    cur.execute("SELECT COUNT(*) FROM ai_training_examples WHERE is_active = TRUE")
                    ai_examples_count = int(cur.fetchone()[0])
            db_ok = True
        except Exception:
            db_ok = False

    return ok({
        "service": "manhco-python-backend",
        "status": "healthy",
        "databaseConnected": db_ok,
        "aiExamplesCount": ai_examples_count,
        "geminiConfigured": bool(os.getenv("GEMINI_API_KEY", "").strip()),
        "geminiModel": os.getenv("GEMINI_MODEL", "gemini-3-flash-preview").strip() or "gemini-3-flash-preview",
    })


VALID_SLAT_COLORS = {"YOUNG_PALM", "NATURAL_STRAW", "GOLD_HIGHLIGHT", "INDIGO_HERBAL", "RED_CEDAR_PAINTED"}
VALID_BAND_STYLES = {"none", "center", "double", "triple"}
VALID_WOOD_RAILS = {"DARK_WOOD", "GOLDEN_BAMBOO", "SMOKED_BROWN", "INDIGO_PAINT"}
VALID_MOTIF_CODES = {
    "DOI_CHE_DINH_HOA",
    "DAN_TINH_NHA_SAN",
    "THO_CAM_HOA_SEN",
    "TRONG_DONG_DONG_SON",
    "CHIM_LAC_VIET",
    "HOA_SEN_THANH_CAO",
    "CANH_TRUC_QUAN_TU",
    "VAN_MAY_CO_TRUYEN",
}
VALID_FONT_IDS = {"charm", "dancing", "playfair", "cormorant", "bevietnam"}


def _sanitize_recommendation(
    raw: dict[str, Any],
    req_width: int,
    req_height: int,
    artworks: list[ArtworkCatalogItem],
) -> dict[str, Any]:
    out = dict(raw)
    valid_art_codes = {a.code for a in artworks}
    out["widthCm"] = max(20, min(200, int(out.get("widthCm") or req_width or 40)))
    out["heightCm"] = max(20, min(250, int(out.get("heightCm") or req_height or 60)))
    if out.get("sizeCode") not in {"A4_DESK", "WALL_40_60", "BLIND_80_120"}:
        out["sizeCode"] = "WALL_40_60"
    if out.get("baseColor") not in VALID_SLAT_COLORS:
        out["baseColor"] = "NATURAL_STRAW"
    if out.get("bandColor") not in VALID_SLAT_COLORS:
        out["bandColor"] = "GOLD_HIGHLIGHT"
    if out.get("bandStyle") not in VALID_BAND_STYLES:
        out["bandStyle"] = "double"
    if out.get("woodRail") not in VALID_WOOD_RAILS:
        out["woodRail"] = "DARK_WOOD"
    scenic = out.get("scenicArtworkCode")
    if scenic is not None and valid_art_codes and scenic not in valid_art_codes:
        out["scenicArtworkCode"] = artworks[0].code
    elif not scenic and artworks:
        out["scenicArtworkCode"] = artworks[0].code
    motif = out.get("motifCode")
    if motif is not None and motif not in VALID_MOTIF_CODES:
        out["motifCode"] = "HOA_SEN_THANH_CAO"
    if out.get("fontId") not in VALID_FONT_IDS:
        out["fontId"] = "charm"
    out["text"] = str(out.get("text") or "An Nhiên")[:48]
    return out


async def _call_gemini_json(parts: list[dict[str, Any]], temperature: float = 0.45) -> tuple[dict[str, Any] | None, str | None]:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return None, None

    configured = os.getenv("GEMINI_MODEL", "gemini-3-flash-preview").strip() or "gemini-3-flash-preview"
    candidates: list[str] = []
    for m in (configured, "gemini-3-flash-preview", "gemini-flash-latest"):
        if m and m not in candidates:
            candidates.append(m)

    for model_name in candidates:
        try:
            async with httpx.AsyncClient(timeout=20.0) as client:
                resp = await client.post(
                    f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={api_key}",
                    json={
                        "contents": [{"role": "user", "parts": parts}],
                        "generationConfig": {"responseMimeType": "application/json", "temperature": temperature},
                    },
                )
            if resp.status_code == 200:
                payload = resp.json()
                raw_text = payload["candidates"][0]["content"]["parts"][0]["text"]
                return json.loads(raw_text), model_name
            logger.warning("Gemini model %s returned %s: %s", model_name, resp.status_code, resp.text[:200])
        except Exception as exc:
            logger.warning("Gemini model %s failed: %s", model_name, exc)
    return None, None


@app.post("/api/ai/recommend")
async def recommend_design(req: RecommendRequest) -> dict[str, Any]:
    prompt_tokens = _tokenize(req.prompt)
    merged_examples = req.trainingExamples if req.trainingExamples else _fetch_db_examples(20)

    ranked_examples = sorted(
        merged_examples,
        key=lambda ex: (_score_similarity(prompt_tokens, ex.promptInput) * 10.0) + (ex.score * 0.2),
        reverse=True,
    )
    best_example = ranked_examples[0] if ranked_examples else None
    best_similarity = _score_similarity(prompt_tokens, best_example.promptInput) if best_example else 0.0

    artwork_lines = "\n".join([f"- {a.code}: {a.label} ({a.description})" for a in req.artworks]) or "NONE"
    example_lines = "\n".join([
        f"- Khách: \"{ex.promptInput}\" => Mẫu: {json.dumps(ex.idealOutputJson, ensure_ascii=False)}"
        for ex in ranked_examples[:5]
    ]) or "Chưa có dữ liệu huấn luyện."

    system_prompt = (
        "Bạn là Nghệ nhân Cố vấn Thẩm mỹ của HTX Mành Cọ Đồng Thịnh, Thái Nguyên.\n"
        "QUY TẮC THỦ CÔNG THỰC TẾ: Xưởng nghệ nhân chỉ dệt PHÔI MÀNH CỌ TRƠN (nan ngang cọ non/vàng rơm/chàm + cột chỉ trắng đan dọc), KHÔNG vẽ mỹ thuật trực tiếp lên nan.\n"
        "Nhiệm vụ: Gợi ý 1 cấu hình PHÔI MÀNH CỌ TRƠN kết hợp BỘ PHỤ KIỆN DECOR NỔI 3D (charm gỗ khắc laser, chữ gỗ nổi thư pháp, hoa khô ép, thẻ gỗ QR) gắn vật lý lên bề mặt nan cọ có độ dày và bóng đổ tự nhiên.\n"
        f"Danh sách tranh mẫu tham khảo (hoặc để null nếu thuần charm nổi 3D):\n{artwork_lines}\n\n"
        f"Dữ liệu mẫu chuẩn từ SQL:\n{example_lines}\n\n"
        "Chỉ trả về JSON hợp lệ gồm các trường:\n"
        '{"sizeCode":"A4_DESK|WALL_40_60|BLIND_80_120","widthCm":int,"heightCm":int,'
        '"baseColor":"YOUNG_PALM|NATURAL_STRAW|GOLD_HIGHLIGHT|INDIGO_HERBAL|RED_CEDAR_PAINTED",'
        '"bandColor":"...","bandStyle":"none|center|double","woodRail":"DARK_WOOD|GOLDEN_BAMBOO|SMOKED_BROWN|INDIGO_PAINT",'
        '"scenicArtworkCode":"<mã hợp lệ hoặc null>","scenicOpacity":0.88,'
        '"motifCode":"DOI_CHE_DINH_HOA|DAN_TINH_NHA_SAN|THO_CAM_HOA_SEN|TRONG_DONG_DONG_SON|CHIM_LAC_VIET|HOA_SEN_THANH_CAO|CANH_TRUC_QUAN_TU|VAN_MAY_CO_TRUYEN|null",'
        '"motifColor":"#hex","text":"<=48 ký tự","fontId":"charm|dancing|playfair|cormorant|bevietnam",'
        '"inkColor":"#hex","attachments":["hemp_rope_hanger","wooden_qr_tag"],"rationale":"Giải thích rõ phôi dệt trơn + bộ charm 3D gắn nổi bằng tiếng Việt"}'
    )

    parsed, model_used = await _call_gemini_json(
        [{"text": f"{system_prompt}\n\nNhu cầu khách hàng ({req.widthCm}x{req.heightCm}cm): {req.prompt}"}],
        temperature=0.45,
    )
    if parsed:
        sanitized = _sanitize_recommendation(parsed, req.widthCm, req.heightCm, req.artworks)
        sanitized["engine"] = f"python-{model_used}"
        _log_ai_generation("recommend", req.prompt, sanitized, f"python-{model_used}")
        return ok(sanitized)

    fallback = _default_complete_preset(req.prompt, req.artworks)
    if best_example and best_similarity >= 0.28 and isinstance(best_example.idealOutputJson, dict):
        merged = {**fallback, **best_example.idealOutputJson}
        if not merged.get("scenicArtworkCode") and fallback.get("scenicArtworkCode"):
            merged["scenicArtworkCode"] = fallback["scenicArtworkCode"]
        merged["engine"] = "python-trained-memory"
        if not merged.get("rationale"):
            merged["rationale"] = f"Áp dụng từ mẫu chuẩn đã huấn luyện cho nhu cầu \"{best_example.promptInput}\"."
        _log_ai_generation("recommend", req.prompt, merged, "python-trained-memory")
        return ok(merged)

    _log_ai_generation("recommend", req.prompt, fallback, "python-craft-ranker")
    return ok(fallback)


@app.post("/api/ai/chat")
async def ai_design_chat(req: AiChatRequest) -> dict[str, Any]:
    """
    Multi-turn conversational + optional room-image AI designer powered by Python + Gemini.
    Always returns both a friendly Vietnamese assistant reply and a structured ready-made recommendation preset.
    """
    last_user_msg = next((m.content for m in reversed(req.messages) if m.role == "user"), req.messages[-1].content)
    prompt_tokens = _tokenize(last_user_msg)
    merged_examples = req.trainingExamples if req.trainingExamples else _fetch_db_examples(20)
    ranked_examples = sorted(
        merged_examples,
        key=lambda ex: (_score_similarity(prompt_tokens, ex.promptInput) * 10.0) + (ex.score * 0.2),
        reverse=True,
    )

    artwork_lines = "\n".join([f"- {a.code}: {a.label} ({a.description})" for a in req.artworks]) or "NONE"
    example_lines = "\n".join([
        f"- \"{ex.promptInput}\" => {json.dumps(ex.idealOutputJson, ensure_ascii=False)}"
        for ex in ranked_examples[:4]
    ]) or "Chưa có."

    system_inst = (
        "Bạn là Chuyên gia Cố vấn Thiết kế Mành Cọ Thủ Công Đồng Thịnh (Thái Nguyên).\n"
        "NGUYÊN TẮC XƯỞNG THẬT: Cô chú nghệ nhân chỉ dệt PHÔI MÀNH CỌ TRƠN (nan ngang + chỉ trắng đan dọc, KHÔNG vẽ lên nan); các chi tiết trang trí là PHỤ KIỆN CHARM NỔI 3D (gỗ khắc laser, chữ gỗ nổi, cụm hoa lá ép, thẻ gỗ QR) gắn nổi lên mặt mành.\n"
        "Hãy trò chuyện thân thiện với khách (tiếng Việt), tư vấn rõ phôi nan + bộ charm 3D đi kèm, đồng thời đề xuất 1 cấu hình mẫu phù hợp nhất (kể cả phân tích ảnh phòng khách gửi kèm nếu có).\n"
        f"Mẫu phối tham khảo sẵn có: {artwork_lines}\n"
        f"Mẫu huấn luyện từ SQL: {example_lines}\n"
        "Trả về JSON duy nhất gồm 2 khóa: {\"reply\": \"Câu tư vấn ngắn gọn dễ hiểu cho khách\", \"recommendation\": {...đúng schema sizeCode, widthCm, heightCm, baseColor, bandColor, bandStyle, woodRail, scenicArtworkCode, scenicOpacity, motifCode, motifColor, text, fontId, inkColor, attachments, rationale...}}"
    )
    parts: list[dict[str, Any]] = [
        {
            "text": system_inst
            + "\n\nLịch sử hội thoại:\n"
            + "\n".join([f"{m.role.upper()}: {m.content}" for m in req.messages[-6:]])
        }
    ]
    if req.imageBase64 and req.imageBase64.startswith("data:image/"):
        header, b64 = req.imageBase64.split(",", 1)
        mime = header.split(";")[0].replace("data:", "")
        parts.append({"inlineData": {"mimeType": mime, "data": b64}})

    parsed, model_used = await _call_gemini_json(parts, temperature=0.55)
    if parsed:
        raw_rec = parsed.get("recommendation") or _default_complete_preset(last_user_msg, req.artworks)
        rec = _sanitize_recommendation(raw_rec, req.widthCm, req.heightCm, req.artworks)
        out = {
            "reply": parsed.get("reply") or rec.get("rationale") or "Tôi đã phối sẵn một mẫu hợp với ý bạn.",
            "recommendation": rec,
            "engine": f"python-{model_used}-multimodal",
        }
        _log_ai_generation("chat", last_user_msg, out, out["engine"])
        return ok(out)

    preset = _default_complete_preset(last_user_msg, req.artworks)
    tone_note = _analyze_room_image_tone(req.imageBase64) if req.imageBase64 else ""
    if tone_note and "tông trầm tối" in tone_note:
        preset["baseColor"] = "NATURAL_STRAW"
    elif tone_note and "sắc xanh" in tone_note:
        preset["baseColor"] = "YOUNG_PALM"

    reply_parts = [
        f"Dựa trên chia sẻ của bạn (\"{last_user_msg}\"), tôi gợi ý mẫu phối hoàn chỉnh này: {preset['rationale']}",
    ]
    if tone_note:
        reply_parts.append(tone_note)
    reply_parts.append("Bạn có thể bấm \"Áp mẫu lên Studio\" rồi kéo/xoay chữ & họa tiết trực tiếp như Canva nhé!")

    out = {
        "reply": " ".join(reply_parts),
        "recommendation": preset,
        "engine": "python-multimodal-craft-assistant",
    }
    _log_ai_generation("chat", last_user_msg, out, out["engine"])
    return ok(out)


@app.post("/api/vision/extract-lineart")
def extract_lineart(req: LineArtRequest) -> dict[str, Any]:
    raw = req.imageBase64
    if "," in raw and raw.startswith("data:"):
        raw = raw.split(",", 1)[1]

    try:
        img_bytes = base64.b64decode(raw)
        with Image.open(io.BytesIO(img_bytes)) as img:
            rgba = img.convert("RGBA")
            if max(rgba.size) > req.maxDim:
                rgba.thumbnail((req.maxDim, req.maxDim), Image.Resampling.LANCZOS)

            arr = np.array(rgba, dtype=np.uint8)
            rgb = arr[:, :, :3].astype(np.float32)
            luma = 0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]
            saturation = np.max(rgb, axis=2) - np.min(rgb, axis=2)

            low_cut = float(req.threshold - 32)
            high_cut = float(req.threshold)
            neutral_paper = np.clip((high_cut - luma) / max(1.0, high_cut - low_cut), 0.0, 1.0)
            color_keep = np.clip(saturation / 36.0, 0.0, 1.0)
            alpha_mask = np.maximum(neutral_paper, color_keep * (luma < 248))

            new_alpha = (alpha_mask * arr[:, :, 3].astype(np.float32)).clip(0, 255).astype(np.uint8)
            arr[:, :, 3] = new_alpha

            out_img = Image.fromarray(arr, mode="RGBA")
            buf = io.BytesIO()
            out_img.save(buf, format="PNG", optimize=True)
            encoded = base64.b64encode(buf.getvalue()).decode("ascii")

            return ok({
                "dataUrl": f"data:image/png;base64,{encoded}",
                "width": out_img.width,
                "height": out_img.height,
            })
    except Exception as exc:
        return fail("IMAGE_PROCESS_FAILED", f"Không xử lý được tách nền ảnh nét vẽ: {exc}")


@app.post("/api/notifications/send-email")
def send_email(req: SendEmailRequest) -> dict[str, Any]:
    smtp_user = (req.smtpUser or os.getenv("SMTP_USER", "")).strip()
    smtp_pass = (req.smtpPass or os.getenv("SMTP_PASS", "")).strip()
    smtp_host = (req.smtpHost or os.getenv("SMTP_HOST", "smtp.gmail.com")).strip()
    smtp_port = req.smtpPort or int(os.getenv("SMTP_PORT", "587"))

    if not smtp_user or not smtp_pass:
        return fail("SMTP_NOT_CONFIGURED", "Chưa cấu hình SMTP_USER / SMTP_PASS (Gmail App Password).")

    try:
        msg = EmailMessage()
        msg["Subject"] = req.subject
        msg["From"] = f"Mành Cọ Đồng Thịnh <{smtp_user}>"
        msg["To"] = req.to
        msg.set_content(req.textBody)
        if req.htmlBody and req.htmlBody.strip():
            msg.add_alternative(req.htmlBody, subtype="html")

        context = ssl.create_default_context()
        if smtp_port == 465:
            with smtplib.SMTP_SSL(smtp_host, smtp_port, context=context, timeout=10) as server:
                server.login(smtp_user, smtp_pass)
                server.send_message(msg)
        else:
            with smtplib.SMTP(smtp_host, smtp_port, timeout=10) as server:
                server.ehlo()
                server.starttls(context=context)
                server.login(smtp_user, smtp_pass)
                server.send_message(msg)

        return ok({"sent": True, "recipient": req.to})
    except Exception as exc:
        return fail("SMTP_SEND_FAILED", f"Không gửi được Gmail: {exc}")


class GenerateSvgRequest(BaseModel):
    prompt: str = Field(..., min_length=2, max_length=600)
    styleHint: str = "Tranh khắc gỗ / thủy mặc mành cọ Việt Nam"


def _sanitize_svg_markup(raw_svg: str) -> str | None:
    m = re.search(r"<svg\b[^>]*>[\s\S]*?</svg>", raw_svg, flags=re.IGNORECASE)
    if not m:
        return None
    svg = m.group(0)
    # Strip executable/dangerous elements and attributes
    svg = re.sub(r"<\s*(script|foreignObject|iframe|object|embed)[^>]*>[\s\S]*?<\s*/\s*\1\s*>", "", svg, flags=re.IGNORECASE)
    svg = re.sub(r"\son[a-z]+\s*=\s*(['\"]).*?\1", "", svg, flags=re.IGNORECASE)
    svg = re.sub(r"javascript:", "", svg, flags=re.IGNORECASE)
    if 'viewBox' not in svg and 'viewbox' not in svg.lower():
        svg = re.sub(r"<svg\b", '<svg viewBox="0 0 400 400"', svg, count=1, flags=re.IGNORECASE)
    return svg


def _fallback_procedural_svg(prompt: str) -> str:
    p = _strip_accents(prompt.lower())
    if any(k in p for k in ("sen", "lotus", "chua", "thien")):
        return (
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" fill="none">'
            '<circle cx="200" cy="145" r="56" fill="#D6C38B" opacity="0.45"/>'
            '<path d="M200 110 C225 150 235 190 200 235 C165 190 175 150 200 110 Z" fill="#8B261D" fill-opacity="0.82" stroke="#2D1F16" stroke-width="4"/>'
            '<path d="M165 138 C135 170 140 212 195 235 C175 195 175 162 165 138 Z" fill="#9B3528" fill-opacity="0.72" stroke="#2D1F16" stroke-width="3.5"/>'
            '<path d="M235 138 C265 170 260 212 205 235 C225 195 225 162 235 138 Z" fill="#9B3528" fill-opacity="0.72" stroke="#2D1F16" stroke-width="3.5"/>'
            '<path d="M105 245 Q200 280 295 245 Q245 305 200 295 Q155 305 105 245 Z" fill="#4A5D23" fill-opacity="0.8" stroke="#2D1F16" stroke-width="4"/>'
            '<path d="M200 295 L200 355" stroke="#2D1F16" stroke-width="6" stroke-linecap="round"/>'
            '<path d="M90 340 Q200 320 310 340" stroke="#3B4D4B" stroke-width="4" stroke-linecap="round"/>'
            '</svg>'
        )
    if any(k in p for k in ("ca", "chep", "song", "nuoc", "ho")):
        return (
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" fill="none">'
            '<circle cx="290" cy="110" r="44" fill="#8B261D" fill-opacity="0.82"/>'
            '<path d="M110 210 Q190 130 275 195 Q215 245 110 210 Z" fill="#9B3528" fill-opacity="0.85" stroke="#2D1F16" stroke-width="4"/>'
            '<path d="M110 210 L65 175 L82 210 L65 245 Z" fill="#D6C38B" stroke="#2D1F16" stroke-width="4"/>'
            '<circle cx="240" cy="192" r="5" fill="#FAF8F2"/>'
            '<path d="M70 285 Q135 255 200 285 T330 285" stroke="#3B4D4B" stroke-width="5" stroke-linecap="round"/>'
            '<path d="M95 318 Q155 292 215 318 T315 318" stroke="#4A5D23" stroke-width="4" stroke-linecap="round"/>'
            '</svg>'
        )
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" fill="none">'
        '<circle cx="275" cy="115" r="45" fill="#8B261D" fill-opacity="0.85"/>'
        '<path d="M40 275 L145 145 L220 225 L295 160 L365 275 Z" fill="#4A5D23" fill-opacity="0.72" stroke="#2D1F16" stroke-width="4.5" stroke-linejoin="round"/>'
        '<path d="M110 275 Q205 220 315 275" stroke="#D6C38B" stroke-width="6" stroke-linecap="round"/>'
        '<path d="M60 315 Q160 285 260 315 T350 315" stroke="#3B4D4B" stroke-width="4.5" stroke-linecap="round"/>'
        '<path d="M145 115 Q160 100 175 115 Q190 100 205 115" stroke="#2D1F16" stroke-width="3.5" stroke-linecap="round"/>'
        '</svg>'
    )


@app.post("/api/ai/generate-svg")
async def ai_generate_svg(req: GenerateSvgRequest) -> dict[str, Any]:
    prompt_inst = (
        "Bạn là nghệ nhân thiết kế Charm gỗ khắc laser & phù điêu thủ công Việt Nam.\n"
        "Hãy vẽ MỘT hình minh họa vector SVG mới (nền trong suốt, hình khối gọn khép kín để cắt laser/ép nổi gắn lên phôi mành cọ trơn; KHÔNG chèn <script> hay text rời).\n"
        "Yêu cầu kỹ thuật:\n"
        "- viewBox=\"0 0 400 400\", từ 8 đến 22 phần tử (<path>, <circle>, <ellipse>) nét dày tạo cảm giác phù điêu nổi 3D.\n"
        "- Bảng màu gỗ & thảo mộc: nâu gỗ cháy #2D1F16, đỏ son #8B261D, xanh rêu #4A5D23, vàng gỗ sồi #D6C38B, chàm #3B4D4B.\n"
        "- Chỉ trả về JSON: {\"title\": \"Tên charm ngắn tiếng Việt\", \"svg\": \"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'>...</svg>\"}\n\n"
        f"Mô tả phụ kiện Charm 3D cần tạo: {req.prompt}\nPhong cách: {req.styleHint}"
    )
    parsed, model_used = await _call_gemini_json([{"text": prompt_inst}], temperature=0.6)
    svg_clean = _sanitize_svg_markup(str(parsed.get("svg", ""))) if parsed else None
    title = str(parsed.get("title") or req.prompt[:32]).strip() if parsed else req.prompt[:32]
    engine = f"gemini-svg-{model_used}" if svg_clean and model_used else "procedural-svg-fallback"
    if not svg_clean:
        svg_clean = _fallback_procedural_svg(req.prompt)

    b64 = base64.b64encode(svg_clean.encode("utf-8")).decode("ascii")
    return ok({
        "title": title,
        "svgMarkup": svg_clean,
        "dataUrl": f"data:image/svg+xml;base64,{b64}",
        "engine": engine,
    })


@app.post("/api/production/slat-metrics")
def compute_slat_metrics(req: SlatMetricsRequest) -> dict[str, Any]:
    slat_count = max(32, round(req.heightCm / 0.31))
    cord_columns = max(3, min(14, math.ceil(req.widthCm / 14) + 2))
    area_m2 = (req.widthCm * req.heightCm) / 10000.0
    base_price = max(145000, round(area_m2 * 780000 / 5000) * 5000)
    art_fee = 65000 if req.hasScenicArt else 0
    motif_fee = req.motifCount * 20000
    text_fee = 30000 if req.hasText else 0

    return ok({
        "slatCount": slat_count,
        "cordColumns": cord_columns,
        "estimatedWeightKg": round(area_m2 * 1.45, 2),
        "referencePriceVnd": base_price + art_fee + motif_fee + text_fee,
    })
