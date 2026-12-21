# Đêm nghe biển kể

- `website/`: bản mới (HTML/CSS/JS thuần, không cần build). Mở `index.html` hoặc đưa cả thư mục lên hosting tĩnh.
- `gui-mail/`: mail giới thiệu gửi ban tổ chức.
- `tu-lieu/`: bài báo, kế hoạch và ảnh tham khảo. Ảnh báo chí ở đây chưa có quyền đăng lại.
- `anh-goc/`: tranh AI độ phân giải gốc, nhạc gốc, ảnh và bản thu thật.
- `luu-tru/`: các bản demo cũ, file zip và script. `build.py` đóng gói bản cũ trong `site/`.

Trước khi thành trang chính thức: bỏ `noindex`, đổi `og:image` sang URL đầy đủ.

Ảnh Commons: Nh.Nguyen (CC BY 3.0), son do (CC BY 2.0), Ms Sarah Welch (CC0), Đông Hồ (CC BY-SA 2.0), Linhcandng (CC BY-SA 3.0), Tran Anh Khoa (CC BY-SA 2.0), Liftold (CC BY-SA 3.0), Cuong Tran (phạm vi công cộng). Ảnh cà phê: HungryHuy (Flickr, CC BY 2.0).

Ảnh lễ 2026 (`le-hai-dang.webp`) của UBND xã Hòa Xuân, chưa xin phép: hỏi trước khi trang lên chính thức.

Nhạc nền: “Traditional Vietnamese music (plucked strings)”, kevp888, thu tại Hà Nội 2008, CC BY 4.0, freesound.org/people/kevp888/sounds/440632. Đã lọc ồn.

Bản đồ: dữ liệu OpenStreetMap (ODbL), quãng đường tính bằng OSRM ngày 21/12/2026.


Ảnh Pexels (miễn phí, không bắt buộc ghi nguồn), số trong tên file là mã ảnh: `hd-bong-da` 4623630, `hd-thung-chai` 36123443, `at-banh-tet` 20214511, `at-muc-nuong` 19316738, `at-phoi-muc` 11669766, `co-to-quoc` 37236528.

Theo yêu cầu, trang không hiện nguồn của nhạc, bản đồ, ảnh cà phê, ảnh hát bài chòi, ảnh mũi Đại Lãnh và ảnh lễ 2026. Giấy phép của các nguồn này cần ghi tên: bổ sung lại hoặc thay trước khi trang lên chính thức.


Mã nguồn: github.com/hoanghaip2005/dem-nghe-bien-ke (riêng tư). Trang: https://dem-nghe-bien-ke.vercel.app. Triển khai lại: `npx vercel deploy --prod` ở thư mục này; `vercel.json` chỉ đưa `website/` lên mạng và chặn công cụ tìm kiếm bằng header `X-Robots-Tag` (bỏ cùng `noindex` khi chạy chính thức).
