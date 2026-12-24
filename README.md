# V-Worship

Website static của Vision Worship Team, cùng repo với tài liệu của team. Gộp hai dự án `music-reference` và `lyric-slide-maker`, thêm trang duyệt tài liệu.

Tài liệu của team nằm trong `_wst_docs/`; mọi thư mục khác là code của website.

| Trang | Đường dẫn | Nội dung |
|---|---|---|
| Bài hát | `/songs/` | Tìm, lọc bài hát; mỗi bài có video, bản nhạc và các file trùng tên trong `_wst_docs/` |
| Slide maker | `/slide-maker/index.html` | Dán lời → slide, trình chiếu, xuất `.pptx` |
| Tài liệu | `/library/` | Mọi file trong `_wst_docs/`; bấm vào mở trên GitHub (sau khi đã push) |

Nút **Tạo slide** ở trang bài hát mở Slide maker với tên bài điền sẵn. Trong Slide maker cũng chọn được bài từ danh sách.

## Chạy

Cần Node 20+, pnpm và git.

```bash
pnpm install
pnpm dev      # http://localhost:3000
pnpm build    # xuất ra out/
```

Kiểm tra trước khi commit: `pnpm lint`, `pnpm typecheck`, `pnpm test`.

## Thêm / sửa bài hát

1. Sửa `data/songs.xlsx` (dòng 1 là tên cột; ô trống hoặc `-` nghĩa là chưa có).
2. Chạy `pnpm import:excel data/songs.xlsx`. Lệnh này **ghi đè** mọi `data/song_list_*.json`, nên đừng sửa tay các file JSON.
3. Build lại.

Cột: `slug`, `eng-title`, `vi-title`, `author`, `genre` (tối đa 3, cách nhau bằng dấu phẩy), `PIC` (người trình bày), `en-url`, `vi-url`, `sheet-url`, `key-chord`.

Danh sách chỉ hiện bài có tên ở ngôn ngữ đang chọn (VI / EN).

**Slide của bài hát**: đặt file trong `_wst_docs/` với đúng tên bài, ví dụ `_wst_docs/_slides/_Reckless_Love.pptx`, rồi commit. Site tự ghép theo tên. Muốn tải trực tiếp từ site mà không qua GitHub thì đặt ở `public/slides/<slug>.pptx`.

## Thêm nền cho Slide maker

Đặt file vào `public/slide-maker/assets/` (`images/`, `gifs/`, `mp4/`), rồi:

```bash
npm i --no-save playwright && pip install pillow
node tools/build-video-posters.mjs && python3 tools/build-backgrounds.py
```

## Đưa lên mạng

Mỗi lần push lên nhánh `God`, `.github/workflows/deploy.yml` tự kiểm tra, build và đưa site lên GitHub Pages: <https://phanngoctrieu.github.io/vision_worship_team/>.

Lưu ý: repo và site đều công khai, ai cũng xem và tải được file trong `_wst_docs/`.

Muốn đặt ở host khác: `out/` là file tĩnh; nếu nằm ở đường dẫn con thì build với `BASE_PATH=/duong-dan pnpm build`.
