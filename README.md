# Lingo

Ứng dụng học tiếng Anh có giao diện tiếng Việt. Cài Node.js 24, mở terminal trong thư mục dự án và chạy `node server.cjs`. Mở [Lingo](http://localhost:4388) trong Chrome hoặc Edge.

## Học từ bằng tranh

- [Mất gốc và cơ bản](http://localhost:4388/tu-vung-tranh/nen-tang) có 100 chủ đề, mỗi chủ đề 10 từ hoặc cụm từ.
- [TOEIC](http://localhost:4388/tu-vung-tranh/toeic) và [IELTS](http://localhost:4388/tu-vung-tranh/ielts) mỗi khóa có 100 chủ đề, gồm 1.000 từ và cụm từ.
- Bốn bài luyện trên mỗi chủ đề dùng lại 10 mục theo bốn cách. Ảnh được chọn theo từ khóa và ngữ cảnh. Một số ảnh chỉ gợi tình huống, đặc biệt với khái niệm trừu tượng. Các ví dụ song ngữ kết hợp câu biên soạn riêng và mẫu câu theo chủ đề.
- Điểm và từ đã nhớ được lưu trong trình duyệt. Âm thanh tổng hợp dùng giọng Mỹ, có thể có khác biệt với IPA.

## Thi thử và AI

Các đề là bài luyện tự biên soạn. AI là tùy chọn, cần khóa Gemini riêng. Dùng Setup-AI.cmd trên Windows hoặc đặt GEMINI_API_KEY trong .env. Không chia sẻ tệp .env. Khi bấm gửi chấm, bài viết hoặc âm thanh sẽ gửi đến Google. Kiểm tra giá và chính sách dữ liệu của Google trước khi dùng.

## Kiểm tra và dữ liệu

Dữ liệu câu ví dụ nằm trong `scenes.txt` và `examples-specific.txt`. Sau khi thay câu và tạo lại dữ liệu, chạy `./picture-voice.ps1 -ExamplesOnly` rồi `python picture-build.py 0 --examples` để đồng bộ lại giọng đọc.

Các chủ đề mở rộng nằm trong `toeic.txt` và `ielts.txt`. Chạy `python build-vocab.py` để tạo lại dữ liệu với `exam_vocab.py`. Giữ nguyên thứ tự các dòng để bảo toàn mã thẻ và tiến độ.

Chạy `node test.cjs` và `node ai-test.cjs`. Để kiểm tra trên giao diện, khởi động máy chủ, cài Playwright cho Python và Chrome rồi chạy `python pictures-test.py`. Không cần dựng lại dữ liệu để sử dụng ứng dụng.

- Ảnh từ vựng từ [Pexels](https://www.pexels.com/license/), tra cứu qua [dữ liệu mô tả ảnh](https://huggingface.co/datasets/CaptionEmporium/pexels-568k-internvl2). Mỗi dòng dữ liệu trong `photo-sources.json` lưu mã ảnh, URL và tiêu đề theo thứ tự thẻ. Thẻ có mã i dùng ảnh `photos/{10000+i}.jpg`.

- Ảnh từ vựng từ [Pexels](https://www.pexels.com/license/), tra cứu qua [dữ liệu mô tả ảnh](https://huggingface.co/datasets/CaptionEmporium/pexels-568k-internvl2). Mỗi dòng dữ liệu trong `photo-sources.json` lưu mã ảnh, URL và tiêu đề theo thứ tự thẻ. Thẻ có mã i dùng ảnh `photos/{10000+i}.jpg`.
- Phiên âm Mỹ mở rộng chuyển đổi từ [CMUdict](https://github.com/cmusphinx/cmudict), xem [giấy phép](CMU-LICENSE.txt). Dấu nhấn và một số âm được điều chỉnh cho mục đích học.
- Ảnh luyện thi từ Pexels. Liên kết ảnh gốc trong photos.py và trang Thi thử.
