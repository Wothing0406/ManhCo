# Quy Tắc Chọn Skill & Hỗ Trợ AI Agent

> Skill là tài liệu hướng dẫn chuyên môn giúp AI làm đúng chuẩn, **không phải thư viện runtime** và không tự ý cài thêm framework trái với [AGENTS.md](../../AGENTS.md). Các skill của dự án được cài song song tại `.agents/skills/` (Antigravity) và `.claude/skills/` (Claude Code).

---

## 1. Bảng Điều Hướng Skill Theo Loại Task

| Phần việc trong `manhco` | Skill đã cài trong Dự án / Global | Đường dẫn / Nguồn | Quy chuẩn tích hợp |
|---|---|---|---|
| **Sáng kiến & Thiết kế tính năng mới** | `brainstorming` | `.agents/skills/brainstorming` (`obra/superpowers`) | Làm rõ mục tiêu, các phương án & trade-off trước khi code tính năng mới. |
| **React, Next.js 15 & Hiệu năng Bundle** | `vercel-react-best-practices`, `next-best-practices`, `vercel-composition-patterns`, `vercel-react-view-transitions` | `.agents/skills/` (`vercel-labs/*`, `fcakyon/*`) | Loại bỏ waterfall (`Promise.all`), dynamic import cho Live Camera modal, tránh boolean prop bloat, tách Server/Client component sạch. |
| **Thiết kế UI Heritage Classic & Accessibility** | `frontend-design`, `web-design-guidelines`, `modern-web-guidance` | `.agents/skills/` (`anthropics/skills`, `vercel-labs/agent-skills`) | Tôn trọng `prefers-reduced-motion`, `aria-label` cho hotspot, `tabular-nums` bảng giá/RLE, `overscroll-contain` trên modal, không dùng UI card SaaS đại trà. |
| **React 3D Storyboard, 3D Hover & Motion** | `web3d-integration-patterns`, `react-three-fiber`, `lightweight-3d-effects`, `motion-framer` | `.agents/skills/` (`freshtechbro/claudedesignskills`) | Giữ nguyên tắc từ [06-animation-3d-va-figma-motion.md](../02-engineering/06-animation-3d-va-figma-motion.md): tách container `perspective` khỏi vật thể transform, đặt `transformOrigin` ở thanh nẹp treo (`50% 4%`). |
| **Figma UI, 3D Transforms & Motion → Code** | `figma-use`, `figma-3d-transforms`, `figma-use-motion`, `figma-implement-motion` | Plugin `figma` (Global) | Bám Figma tokens Heritage Classic và file `67BBsdSwP4BEIGh8CepsfI`. |
| **TypeScript An toàn & Clean Architecture** | `typescript-best-practices` | `.agents/skills/typescript-best-practices` | Validate boundary bằng Zod, hạn chế `as` cast, suy diễn type qua `z.infer`. |
| **PostgreSQL & Prisma ORM (15 bảng)** | `prisma-client-api`, `prisma-postgres` | `.agents/skills/` (`prisma/skills`) | Khớp `Route -> Zod -> Service -> Repository`, bọc ACID `prisma.$transaction`, tránh N+1 query. |
| **Kiểm thử Unit & E2E Browser (`T012`)** | `playwright-best-practices` | `.agents/skills/playwright-best-practices` | Khớp `AC <-> TC` trong `tests.md`, test luồng thiết kế → giỏ hàng → admin → magic link trên mobile & desktop. |
| **Kiểm tra Dependencies & Scope nội bộ** | `dependency-doctor`, `scope-creep-detector`, `commit-archaeologist`, `first-reader` | Plugin `awesome-llm-apps` (Global) | Chạy offline kiểm tra `package.json`, giữ diff bám sát `spec.md` của task `TNNN`. |

## 2. Ghi Chú Đồng Bộ Nguồn Skill

- Kho `fcakyon/claude-codex-settings` không chứa tên skill `react-skills` theo đúng chuỗi ký tự mà cung cấp bộ `vercel-composition-patterns`, `vercel-react-view-transitions`, `typescript-best-practices`, và `modern-web-guidance` — tất cả đã được thêm đầy đủ vào `.agents/skills/` và `.claude/skills/`.
- Khi kiểm tra hoặc tìm thêm skill chuyên sâu cho `manhco`:
  ```bash
  npx skills find <tu-khoa>
  python scripts/check_docs_links.py
  python scripts/check_task_records.py
  ```
