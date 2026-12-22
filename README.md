# Lingo

Ứng dụng học tiếng Anh có giao diện tiếng Việt. Cài Node.js 24, mở terminal trong thư mục dự án và chạy `node server.cjs`. Mở [Lingo](http://localhost:4388) trong Chrome hoặc Edge.

## Học từ bằng tranh

- [Mất gốc và cơ bản](http://localhost:4388/tu-vung-tranh/nen-tang) có 100 chủ đề, mỗi chủ đề 10 từ hoặc cụm từ.
- [TOEIC](http://localhost:4388/tu-vung-tranh/toeic) và [IELTS](http://localhost:4388/tu-vung-tranh/ielts) mỗi khóa có 100 chủ đề, gồm 1.000 từ và cụm từ.
- Bốn bài luyện trên mỗi chủ đề dùng lại 10 mục theo bốn cách. Một số hình chỉ gợi nghĩa. Các câu ví dụ mở rộng được biên soạn theo mẫu.
- Điểm và từ đã nhớ được lưu trong trình duyệt. Âm thanh tổng hợp dùng giọng Mỹ, có thể có khác biệt với IPA.

## Thi thử và AI

Các đề là bài luyện tự biên soạn. AI là tùy chọn, cần khóa Gemini riêng. Dùng Setup-AI.cmd trên Windows hoặc đặt GEMINI_API_KEY trong .env. Không chia sẻ tệp .env. Khi bấm gửi chấm, bài viết hoặc âm thanh sẽ gửi đến Google. Kiểm tra giá và chính sách dữ liệu của Google trước khi dùng.

## Kiểm tra và dữ liệu

Các chủ đề mở rộng nằm trong `toeic.txt` và `ielts.txt`. Chạy `python build-vocab.py` để tạo lại dữ liệu với `exam_vocab.py`. Giữ nguyên thứ tự các dòng để bảo toàn mã thẻ và tiến độ.

Chạy `node test.cjs` và `node ai-test.cjs`. Để kiểm tra trên giao diện, khởi động máy chủ, cài Playwright cho Python và Chrome rồi chạy `python pictures-test.py`. Không cần dựng lại dữ liệu để sử dụng ứng dụng.

Dữ liệu nền ở pictures.js và vocab.txt. Để tạo lại picture-extra.js và picture-art.js, đặt cmudict.dict từ CMUdict tại cmu.dict và lưu bản ZIP Twemoji v14.0.2 thành twemoji-art.zip. Chạy `python build-vocab.py`. Muốn tạo lại MP3 trên Windows, chạy picture-voice.ps1 với giọng Microsoft Zira Desktop, cài lameenc cho Python rồi chạy `python picture-build.py`.

- Hình [Twemoji v14.0.2](https://github.com/twitter/twemoji/tree/v14.0.2), © Twitter và cộng tác viên, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Các SVG được nhúng dạng dữ liệu base64. Hình tròn màu xám được vẽ riêng.
- Phiên âm Mỹ mở rộng chuyển đổi từ [CMUdict](https://github.com/cmusphinx/cmudict), xem [giấy phép](CMU-LICENSE.txt). Dấu nhấn và một số âm được điều chỉnh cho mục đích học.
- Ảnh luyện thi từ Pexels. Liên kết ảnh gốc trong photos.py và trang Thi thử.
