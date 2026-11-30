"""Scaffold a new tasks/TNNN-short-slug/ folder from tasks/_template/."""

from __future__ import annotations

import argparse
import re
import shutil
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
TASKS_DIR = ROOT / "tasks"
TEMPLATE_DIR = TASKS_DIR / "_template"


def next_task_number() -> int:
    highest = 0
    for item in TASKS_DIR.iterdir():
        if not item.is_dir():
            continue
        match = re.match(r"^T(\d{3,4})-", item.name)
        if match:
            highest = max(highest, int(match.group(1)))
    return highest + 1


def sanitize_slug(raw: str) -> str:
    slug = raw.strip().lower()
    slug = re.sub(r"[^a-z0-9-]+", "-", slug)
    slug = re.sub(r"-{2,}", "-", slug).strip("-")
    if not slug:
        raise ValueError("Slug khong hop le")
    return slug


def main() -> int:
    parser = argparse.ArgumentParser(description="Create a new TNNN-slug task folder from _template.")
    parser.add_argument("slug", help="Short kebab-case slug, e.g. fix-camera-orientation")
    parser.add_argument("--title", default="", help="Human-readable task title")
    parser.add_argument("--goal", default="", help="Verifiable user/system goal")
    args = parser.parse_args()

    if not TEMPLATE_DIR.is_dir():
        print("Missing tasks/_template directory")
        return 1

    num = next_task_number()
    slug = sanitize_slug(args.slug)
    folder_name = f"T{num:03d}-{slug}"
    target_dir = TASKS_DIR / folder_name

    if target_dir.exists():
        print(f"Task folder already exists: {target_dir}")
        return 1

    shutil.copytree(TEMPLATE_DIR, target_dir)

    title = args.title.strip() or slug.replace("-", " ").capitalize()
    goal = args.goal.strip() or "Mo ta mot ket qua kiem chung duoc cho nguoi dung/he thong."

    readme_path = target_dir / "README.md"
    readme = readme_path.read_text(encoding="utf-8")
    readme = readme.replace("# TNNN — Tên nhiệm vụ", f"# T{num:03d} — {title}")
    readme = readme.replace("Một kết quả người dùng/hệ thống kiểm chứng được.", goal)
    readme_path.write_text(readme, encoding="utf-8")

    print(f"Created {target_dir.relative_to(ROOT)} (6 files: README, spec, plan, tests, worklog, handoff)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
