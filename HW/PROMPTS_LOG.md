# Lab 5 Homework (HW1 – HW3) — Prompt Log

Toàn bộ các prompt của người dùng trong phiên làm việc triển khai `HW1`, `HW2`, `HW3` và tạo WBS.

---

## Tổng quan & Đề bài

### Prompt 1
> đây là homework của tôi đọc trước để biết tôi sắp làm gì
>
> *(Đính kèm 8 hình slide đề bài HW1, HW2, HW3 và Code Contract Slides 23–27)*

---

## HW1 — #JusticeForHimassTanVuu Telemetry Reels Platform

### Prompt 2
```text
Đọc đề HW1 tôi vừa cung cấp và project-rules.md.
Khởi tạo project độc lập trong folder HW1 với React + Vite cho frontend, Express 5 và Mongoose 8 cho backend. Tạo TASK_DECOMPOSITION.md ngắn gọn cho HW1.
Sử dụng MongoDB Local với database lab05_hw1. Có thể tham khảo cấu trúc từ EX1 nhưng không sửa EX1 và không phụ thuộc vào folder khác.
Chỉ khởi tạo cấu trúc và dependencies cần thiết, chưa làm chức năng chính.
Commit: chore(hw1): initialize telemetry reels project
```

### Prompt 3
```text
Triển khai backend HW1 bằng Express 5 và Mongoose 8 bám sát code contract trong đề.
Tạo model EvidenceReel (có fps, verticalRecoilDeg, syncOffsetMs, endorsements kiểu Number, timestamps: true, compound index { createdAt: -1, endorsements: -1 }) và model AppealSignature với compound unique index { reelId, voterHash }.
Triển khai GET /api/v2/reels và PATCH /api/v2/reels/:id/endorse idempotent: ghi nhận chữ ký vào AppealSignature rồi dùng atomic $inc tăng endorsements; nếu trùng chữ ký (E11000) thì trả về HTTP 409.
Tạo .env.example, gitignore .env và seed script dữ liệu case study minh họa (mốc Sept 23, 2026 + telemetry metadata). Kiểm tra kết nối DB và test trường hợp endorse thành công, trùng lặp (409) và concurrent requests.
Commit: feat(hw1): implement idempotent atomic endorse api
```

### Prompt 4
```text
Xây dựng giao diện Vertical Reels Feed và Recoil Telemetry HUD trong HW1/frontend theo đúng code contract Slide 24.
Container dùng 100dvh, scroll-snap-type: y mandatory, video dùng object-fit: cover.
Triển khai IntersectionObserver (threshold 0.75) với video.play().catch() và observer.disconnect() khi unmount.
Thêm Recoil Telemetry HUD overlay hiển thị fps, verticalRecoilDeg, syncOffsetMs và pure CSS @keyframes marquee dùng translate3d, có hỗ trợ prefers-reduced-motion.
Các nút điều khiển dùng semantic <button>, aria-pressed, aria-label và stable _id keys. Giữ giao diện đơn giản, đúng yêu cầu đề.
Commit: feat(hw1): implement 60fps reels feed and telemetry hud
```

### Prompt 5
```text
Triển khai lọc clip theo player tags (Himass / TanVuu) và tournament stages cho HW1 bằng zero-effect derived state (useMemo, không dùng useEffect để đồng bộ state lọc).
Kết nối frontend với GET /api/v2/reels dùng AbortController để hủy request cũ khi đổi filter hoặc unmount.
Đảm bảo không xảy ra race condition và danh sách luôn render với stable _id keys.
Commit: feat(hw1): add zero-effect filtering with abort controller
```

### Prompt 6
```text
Kết nối nút Endorse trong ReelCard với PATCH /api/v2/reels/:id/endorse.
Hiển thị trạng thái đã ký/endorse, xử lý phản hồi HTTP 409 khi người dùng đã vote trước đó và đồng bộ số endorsements từ backend.
Kiểm tra lại WCAG 2.2 AA controls, keyboard navigation, responsive và chạy build.
Tạo README.md ngắn gọn hướng dẫn cài đặt, seed DB và chạy HW1. Chỉ báo cáo những gì đã kiểm tra thực tế.
Commit: feat(hw1): integrate idempotent endorse and finalize hw1
```

### Prompt 7
```text
Kiểm tra lại HW1 theo yêu cầu đề và tạo HW1/AI_FAILURE_AUDIT.md bằng tiếng Anh.
Tuân thủ 3 tiêu chuẩn: Hallucination Tracking, Engineering Analysis và Verified Manual Fix.
Tập trung kiểm tra IntersectionObserver cleanup, marquee reduced-motion, zero-effect filtering, AbortController, unique index E11000/409, atomic $inc và WCAG controls.
Ghi nhận khoảng 3 lỗi AI tiêu biểu nếu thực sự có (kèm code lỗi ban đầu, nguyên nhân, code đã sửa và kết quả xác minh). Tuyệt đối không bịa lỗi, không cố tình tạo lỗi để sửa hoặc giả mạo kết quả test/manual fix; không có lỗi thì ghi rõ không phát hiện.
Chỉ sửa lỗi thật ảnh hưởng yêu cầu đề, không refactor thừa.
Commit: docs(hw1): complete ai failure audit
```

### Prompt 8
```text
push đi
```

---

## HW2 — Agentic WebMCP Evidence & Chat Copilot

### Prompt 9
```text
Đọc đề HW2 tôi vừa cung cấp và project-rules.md.
Khởi tạo project độc lập trong folder HW2 với React + Vite (và backend nhẹ nếu cần cho chat/appeal). Tạo TASK_DECOMPOSITION.md ngắn gọn cho HW2.
Tạo dữ liệu telemetry và mốc thời gian ban (server ban log vs 60fps handcam POV) minh họa để phục vụ các tool WebMCP.
Chỉ khởi tạo cấu trúc và dependencies cần thiết (có thể cài zod cho inputSchema validation), chưa làm chức năng chính. Không sửa các folder khác.
Commit: chore(hw2): initialize webmcp copilot project
```

### Prompt 10
```text
Xây dựng giao diện đơn giản cho HW2 gồm khu vực xem Evidence Telemetry / Ban Timeline và khung Chat / Community Appeal để người dùng tương tác trực tiếp.
Thiết kế gọn, responsive, semantic HTML và accessibility cơ bản. Không thêm hiệu ứng hay thư viện UI không cần thiết.
Chưa triển khai WebMCP tools trong task này.
Commit: feat(hw2): implement evidence and chat interface
```

### Prompt 11
```text
Triển khai 3 WebMCP tools bắt buộc trong HW2 bằng imperative API theo đề và Slide 27:
1. queryEvidenceTelemetry (readOnlyHint: true): trả về fps stability, vertical weapon recoil và desync telemetry metrics.
2. compareBanTimeline (readOnlyHint: true): đối chiếu server ban log timestamps với 60fps handcam POV proof.
3. draftCommunityAppeal (readOnlyHint: false): tool ghi dữ liệu có validate inputSchema chặt chẽ bằng JSON/Zod trước khi thực thi.
Đăng ký trong useEffect, gọi unregisterTool() khi unmount và guard bằng 'modelContext' in navigator để không crash trên trình duyệt chưa hỗ trợ.
Nếu API thực tế khác code mẫu, báo rõ khác biệt, không tạo API giả.
Commit: feat(hw2): register typed webmcp tools with lifecycle guard
```

### Prompt 12
```text
Hoàn thiện cơ chế an toàn cho HW2 theo yêu cầu Agentic Safety:
Mọi write action (đặc biệt draftCommunityAppeal) bắt buộc gọi client.requestUserInteraction() trước khi thay đổi state, đảm bảo zero silent mutations.
Nếu người dùng từ chối hoặc không thể xác nhận thì hủy thao tác.
Thêm input sanitization và prompt-injection boundaries cơ bản cho luồng chat đầu vào chưa tin cậy (không render raw HTML, tách dữ liệu chat khỏi lệnh hệ thống).
Kiểm tra cả hai luồng Approve và Cancel cùng payload không hợp lệ.
Commit: feat(hw2): add hitl consent gate and injection defense
```

### Prompt 13
```text
Tạo public/llms.txt mô tả machine-readable các WebMCP tools, schemas, chính sách an toàn thực tế đã triển khai và tạo public/robots.txt với quy định crawler rõ ràng.
Không ghi trong llms.txt những endpoint hoặc giới hạn chưa thực sự có.
Kiểm tra build, kiểm tra fallback khi trình duyệt không có navigator.modelContext và tạo README.md ngắn gọn hướng dẫn chạy + demo dual-interface.
Commit: feat(hw2): add agent discovery files and documentation
```

### Prompt 14
```text
Kiểm tra lại HW2 theo yêu cầu đề và tạo HW2/AI_FAILURE_AUDIT.md bằng tiếng Anh.
Tuân thủ 3 tiêu chuẩn: Hallucination Tracking, Engineering Analysis và Verified Manual Fix.
Tập trung kiểm tra 3 WebMCP tools, readOnlyHint, Zod/JSON inputSchema validation, unregisterTool cleanup, fallback guard, client.requestUserInteraction(), sanitization và llms.txt/robots.txt.
Ghi nhận khoảng 3 lỗi AI tiêu biểu nếu thực sự có (kèm code lỗi ban đầu, nguyên nhân, code đã sửa và kết quả xác minh). Tuyệt đối không bịa lỗi, không cố tình tạo lỗi để sửa hoặc giả mạo kết quả test/manual fix; không có lỗi thì ghi rõ không phát hiện.
Chỉ sửa lỗi thật ảnh hưởng yêu cầu đề, không refactor thừa.
Commit: docs(hw2): complete ai failure audit
```

### Prompt 15
```text
push đi
```

---

## HW3 — Multi-Room Real-Time Chat & Production Deploy

### Prompt 16
```text
Đọc đề HW3 tôi vừa cung cấp và project-rules.md.
Khởi tạo project full-stack độc lập trong folder HW3 (React + Vite, Express 5, Mongoose 8). Tạo TASK_DECOMPOSITION.md ngắn gọn.
Áp dụng Split Context (AppStateContext, AppDispatchContext) và pure useReducer theo Slide 23 để quản lý 2 phòng chat: Community Appeal Hub (#JusticeForHimassTanVuu) và Hen Ho Nhung Khong Yeu (Khiem & Huong Giang).
Có thể tham khảo code từ EX2 nhưng không sửa EX2 và không phụ thuộc folder khác. Tạo .env.example đầy đủ và đảm bảo .env được gitignore.
Commit: chore(hw3): initialize multi-room chat project
```

### Prompt 17
```text
Triển khai đăng nhập Google OAuth phía frontend bằng Firebase v10+ Modular SDK (initializeApp, getAuth, GoogleAuthProvider, signInWithPopup theo Slide 26, không dùng cú pháp v8).
Phía backend Express 5, triển khai middleware verifyFirebaseToken kiểm tra Bearer token và trả về HTTP 401 nếu thiếu hoặc token không hợp lệ.
Tạo Message model và API lấy/gửi tin nhắn theo roomId, dùng database lab05_hw3. Tuyệt đối không hardcode secrets.
Commit: feat(hw3): implement modular firebase auth and bearer guard
```

### Prompt 18
```text
Triển khai Scoped MongoDB Change Streams ở backend theo Slide 27 (watch insert/update, trigger Pusher theo room-${fullDocument.roomId} và có error reconnect handler).
Triển khai src/hooks/useRealtimeRoom.js ở frontend theo Slide 26: subscribe room-${roomId}, dispatch APPEND_MESSAGE, cleanup đầy đủ (unbind_all, unsubscribe, disconnect) và giữ dependency array đúng [roomId, dispatch] (không đưa messages vào dependency).
Kiểm tra gửi trên 20 tin nhắn liên tục trong cùng room chỉ duy trì đúng 1 kết nối WebSocket, không tạo socket mới.
Commit: feat(hw3): implement scoped change streams and leak-free pusher hook
```

### Prompt 19
```text
Hoàn thiện giao diện Multi-Room Chat với Adaptive Drawer dùng CSS @container query chuyển đổi tại ngưỡng 600px và quản lý trạng thái aria-expanded đúng chuẩn.
Đảm bảo tiêu chuẩn WCAG 2.2 AA theo đề: touch targets tối thiểu 44x44px, độ tương phản message bubble >= 4.5:1, aria-live="polite" cho luồng tin nhắn mới, keyboard navigation và focus rõ ràng.
Giữ giao diện gọn, tự nhiên, không overengineering. Kiểm tra build và hướng dẫn tôi chạy Lighthouse Accessibility (mục tiêu >= 95), không tự bịa điểm số nếu chưa đo.
Commit: feat(hw3): add adaptive container drawer and wcag 2.2 aa polish
```

### Prompt 20
```text
Kiểm tra cấu hình CORS, biến môi trường frontend/backend và scripts build/start để HW3 sẵn sàng deploy production (ví dụ Vercel cho frontend, Render cho backend, MongoDB Atlas cho DB).
Kiểm tra kỹ git status/.gitignore đảm bảo không lộ .env hoặc secrets.
Tạo README.md ngắn gọn hướng dẫn chạy local, cấu hình các biến môi trường cần thiết, các bước deploy và chừa sẵn chỗ điền Deployed URL sau khi tôi deploy xong. Không tự deploy hay tự push.
Commit: chore(hw3): prepare production deployment config and readme
```

### Prompt 21
```text
Kiểm tra lại HW3 theo yêu cầu đề và tạo HW3/AI_FAILURE_AUDIT.md bằng tiếng Anh.
Tuân thủ 3 tiêu chuẩn: Hallucination Tracking, Engineering Analysis và Verified Manual Fix.
Tập trung kiểm tra WebSocket leak/dependencies, cleanup Pusher, Scoped Change Streams, Firebase v10+ modular imports, Bearer 401 guard, hardcoded secrets, @container drawer 600px và WCAG 2.2 AA.
Ghi nhận khoảng 3 lỗi AI tiêu biểu nếu thực sự có (kèm code lỗi ban đầu, nguyên nhân, code đã sửa và kết quả xác minh). Tuyệt đối không bịa lỗi, không cố tình tạo lỗi để sửa hoặc giả mạo kết quả test/Lighthouse/manual fix; không có lỗi thì ghi rõ không phát hiện.
Chỉ sửa lỗi thật ảnh hưởng yêu cầu đề, không refactor thừa.
Commit: docs(hw3): complete ai failure audit
```

### Prompt 22
```text
push đi
```

---

## WBS & Xuất Prompt Log

### Prompt 23
```text
làm cho tôi một wbs cho 3 bài homework này có bỏ hình chụp màn hình của web khi chạy 
2 dòng đầu 1 dòng ghi Link gemini: 1 dòng ghi link Github để trống lát tôi tự để vào sau
```

### Prompt 24
```text
biến toàn bộ prompt trong đoạn chat này của tôi thành file .md rồi push lên github cho tôi
```
