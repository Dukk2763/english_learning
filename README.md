# Lingo

> **Người dùng mới?** Xem tài liệu hướng dẫn sử dụng chi tiết từng chức năng tại [**HUONG_DAN_SU_DUNG.md**](HUONG_DAN_SU_DUNG.md).

Ứng dụng học tiếng Anh có giao diện tiếng Việt. Cài Node.js 24, mở terminal trong thư mục dự án và chạy `node server.cjs`. Mở [Lingo](http://localhost:4388) trong Chrome hoặc Edge.

## [Bảng học tập](http://localhost:4388/hoc)

- Chọn lộ trình 30, 60 hoặc 90 ngày. Mục tiêu điểm là định hướng luyện tập. Các bài luyện không dự báo điểm thật.
- [Từ vựng và cấu trúc](http://localhost:4388/hoc/patterns/0/0) gồm 300 bài, mỗi khóa 100 bài. Mỗi bài có 8 cụm song ngữ, luyện chọn cụm theo ngữ cảnh, nhận diện nghĩa, nghe chọn bản dịch, viết theo mẫu, nghe chép bằng giọng đọc của thiết bị và xếp câu. Phần chọn theo ngữ cảnh trộn đều 4 dạng câu hỏi, mỗi dạng 2 câu. Điểm cao nhất của mỗi bài được lưu sau 8 câu.
- Học 5.760 thẻ, gồm 360 thẻ gốc, 3.000 thẻ ảnh và 2.400 thẻ cụm từ. Một từ có thể xuất hiện ở cả hai bộ. Chạm từ trong đoạn văn tiếng Anh, bôi đen cụm hoặc chọn Aa. Báo ảnh và bản dịch được lưu trong phần Tùy chỉnh, không tự gửi cho người khác.
- 100 hội thoại và 100 bài đọc ngắn được tạo theo 20 bối cảnh với 5 biến thể. Mức độ là gợi ý tự học. 500 câu song ngữ có bài luyện hai chiều, xếp câu và nghe chép chính tả. Bộ 44 âm dùng sơ đồ môi minh họa và giọng tổng hợp của trình duyệt. Cần cài giọng Anh trên thiết bị để nghe giọng Anh khi ngoại tuyến.
- Trong [Tùy chỉnh](http://localhost:4388/hoc/settings), bấm Tải về máy và đợi thông báo hoàn thành trước khi ngắt mạng. Cài ứng dụng qua trình duyệt hỗ trợ PWA. Chấm AI, đồng bộ và nguồn ngoài cần mạng.
- Tài khoản dùng SQLite trên máy chủ, mật khẩu băm bằng scrypt. Phiên đăng nhập kéo dài tối đa một giờ và kết thúc khi tải lại trang. Đăng xuất giữ tiến độ trên trình duyệt. Chọn Lưu lên máy chủ ở máy thứ nhất, đăng nhập và chọn Khôi phục ở máy thứ hai. Có thể bật đồng bộ mỗi 12 giây trong phiên đăng nhập. Khi cả hai máy có thay đổi, hãy chọn bản cần giữ. Bản tải về tự động chỉ áp dụng trên trang chủ, bảng học tập và cài đặt. File `.progress.sqlite` nằm ngoài gói tải. Có thể đặt đường dẫn riêng qua `LINGO_DB`.
- Máy chủ chỉ nghe tại 127.0.0.1. Điện thoại và máy tính cần truy cập cùng một máy chủ qua HTTPS để chia sẻ tài khoản. Khi triển khai riêng phải bảo toàn Host qua reverse proxy, bảo vệ máy chủ, sao lưu dữ liệu và giới hạn truy cập API AI.

## Học từ bằng tranh

- [Mất gốc và cơ bản](http://localhost:4388/tu-vung-tranh/nen-tang) có 100 chủ đề, mỗi chủ đề 10 từ hoặc cụm từ.
- [TOEIC](http://localhost:4388/tu-vung-tranh/toeic) và [IELTS](http://localhost:4388/tu-vung-tranh/ielts) mỗi khóa có 100 chủ đề, gồm 1.000 từ và cụm từ.
- Bốn bài luyện trên mỗi chủ đề dùng lại 10 mục theo bốn cách. Ảnh được chọn theo từ khóa và ngữ cảnh. Một số ảnh chỉ gợi tình huống, đặc biệt với khái niệm trừu tượng. Các ví dụ song ngữ kết hợp câu biên soạn riêng và mẫu câu theo chủ đề.
- Điểm và từ đã nhớ được lưu trong trình duyệt. Âm thanh tổng hợp dùng giọng Mỹ, có thể có khác biệt với IPA.

## Thi thử và AI

Mỗi kỳ thi có 10 đề tự luyện. Đề 3–10 có 464 bản ghi giọng tổng hợp và các bài đọc tạo theo cấu trúc chung. Nội dung có thể lặp dạng và chưa được chuẩn hóa theo đề chính thức. Không dùng điểm luyện lại để ước lượng trình độ độc lập. Bài viết band 5–8 là bài minh họa, chưa được giám khảo xác nhận.

Các đề là bài luyện tự biên soạn. AI là tùy chọn, cần khóa Gemini riêng. Dùng Setup-AI.cmd trên Windows hoặc đặt GEMINI_API_KEY trong .env. Không chia sẻ tệp .env. Khi bấm gửi chấm, bài viết hoặc âm thanh sẽ gửi đến Google. Kiểm tra giá và chính sách dữ liệu của Google trước khi dùng.

## Kiểm tra và dữ liệu

Dữ liệu câu ví dụ nằm trong `scenes.txt` và `examples-specific.txt`. Sau khi thay câu và tạo lại dữ liệu, chạy `./picture-voice.ps1 -ExamplesOnly` rồi `python picture-build.py 0 --examples` để đồng bộ lại giọng đọc.

Các chủ đề mở rộng nằm trong `toeic.txt` và `ielts.txt`. Chạy `python build-vocab.py` để tạo lại dữ liệu với `exam_vocab.py`. Giữ nguyên thứ tự các dòng để bảo toàn mã thẻ và tiến độ.

Chạy `node test.cjs` và `node ai-test.cjs`. Để kiểm tra trên giao diện, khởi động máy chủ, cài Playwright cho Python và Chrome rồi chạy `python pictures-test.py`. Không cần dựng lại dữ liệu để sử dụng ứng dụng.

- Ảnh từ vựng từ [Pexels](https://www.pexels.com/license/), tra cứu qua [dữ liệu mô tả ảnh](https://huggingface.co/datasets/CaptionEmporium/pexels-568k-internvl2). Mỗi dòng dữ liệu trong `photo-sources.json` lưu mã ảnh, URL và tiêu đề theo thứ tự thẻ. Thẻ có mã i dùng ảnh `photos/{10000+i}.jpg`.
- Phiên âm Mỹ mở rộng chuyển đổi từ [CMUdict](https://github.com/cmusphinx/cmudict), xem [giấy phép](CMU-LICENSE.txt). Dấu nhấn và một số âm được điều chỉnh cho mục đích học.
- Ảnh luyện thi từ Pexels. Liên kết ảnh gốc trong photos.py và trang Thi thử.

## Học liệu bổ sung

- [WordNet 3.0](https://wordnet.princeton.edu/) qua [NLTK Data](https://github.com/nltk/nltk_data). Mục tra cứu có giấy phép Princeton. Nghĩa tiếng Anh và quan hệ từ là gợi ý từ từ điển, có thể khác nghĩa cụ thể của thẻ. Các cụm từ được chọn theo tần suất xuất hiện liền nhau trong ngữ liệu.
- [Tatoeba](https://tatoeba.org/) qua [ManyThings](https://www.manythings.org/anki/) theo [CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/). Tác giả và mã câu hiển thị cùng ví dụ. Một số câu bổ sung chỉ có tiếng Anh. Câu từ cộng đồng có thể có lỗi.
- [Academic Word List của Averil Coxhead](https://www.wgtn.ac.nz/lals/resources/academicwordlist/awl-headwords), [bản văn bản](https://github.com/smnji/grade-level-drift/blob/main/src/evaluators/wordlists/awl.txt). 570 mục chia thành 10 nhóm.
- Để dựng lại `lexicon.js`, chạy `python build-vocab.py` trước. Đặt `wordnet.zip` thành `.test-tools/wn.zip`, các kho vie-eng, fra-eng và deu-eng thành vie.zip, fra.zip và deu.zip trong cùng thư mục, thêm awl.txt rồi chạy `python build-plus.py`.
- Kiểm thử bổ sung bằng `node accounts-test.cjs` và `python plus-test.py`. Chạy `python package.py` sau khi thay tài nguyên để cập nhật danh sách ngoại tuyến và gói ZIP.

## Phòng luyện tập

- [/hoc/tests](http://localhost:4388/hoc/tests) chia chương theo thứ tự bài trong từng khóa. Mỗi chương tối đa 6 bài. Đề cuối khóa lấy một câu mỗi bài. Điểm ghi riêng trong tiến độ.
- [/hoc/shadow](http://localhost:4388/hoc/shadow) cho phép thu âm, phát liên tiếp và so thời lượng cùng khoảng nghỉ. Các giọng Anh, Mỹ, Úc, Canada, Ấn Độ và New Zealand phụ thuộc giọng cài sẵn. Âm lượng không phản ánh độ chính xác phát âm.
- [/hoc/chat](http://localhost:4388/hoc/chat) dùng Gemini khi người học gửi từng lượt. Chỉ giữ ngữ cảnh sáu tin gần nhất cho yêu cầu tiếp theo. Chuyển bài sẽ xóa hội thoại khỏi giao diện.
- [/hoc/friends](http://localhost:4388/hoc/friends) cần tài khoản trên cùng máy chủ. Chia sẻ mã nhóm riêng với bạn học. Mỗi ngày nhóm chấm lần nộp đầu tiên của mỗi thành viên theo ngày UTC. Kết quả chỉ để chơi và tự luyện.
- [/hoc/admin](http://localhost:4388/hoc/admin) chỉ dành cho quản trị viên. Đăng ký trước, chủ máy chủ chạy `node community.cjs ten_tai_khoan` tại thư mục dự án với đúng LINGO_DB, sau đó đăng nhập lại. Có thể đối chiếu ví dụ, thay nghĩa và chọn ảnh có sẵn, khôi phục thẻ gốc, khóa và mở khóa học viên. Bản chỉnh sửa được lưu vào SQLite. Tải lại khi có kết nối để nhận dữ liệu mới.
- [Mốc chấm IELTS](https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail) và [hướng dẫn TOEIC L&R](https://www.jp.ets.org/pdfs/toeic/toeic-listening-reading-test-examinee-handbook.pdf). Không suy ra điểm chuẩn hóa cho đề chưa được hiệu chuẩn.
- Kiểm tra tích hợp bằng `python -X utf8 workshop-test.py` trên cơ sở dữ liệu tạm và Chrome. Lệnh này mô phỏng micro và phản hồi AI.

## Luyện theo mốc điểm

- [Học online](https://dukk2763.github.io/english_learning/) · [TOEIC](https://dukk2763.github.io/english_learning/#/hoc/scores/0/0) · [IELTS](https://dukk2763.github.io/english_learning/#/hoc/scores/7/0).
- 7 mục tiêu TOEIC từ 350 đến 900+ và 9 mục tiêu IELTS từ 4.0 đến 8.0. Mỗi mục tiêu có 10 bộ gồm tổng cộng 40 câu ngữ pháp và cấu trúc, 30 câu nghe bằng giọng đọc trên thiết bị và 30 câu đọc. Bộ 2–10 khai thác ví dụ song ngữ và văn bản từ kho bài học và đề thi. Mức độ gợi ý phục vụ tự học. Kết quả không phải điểm thi quy đổi.
- Mục Luyện thêm dẫn vào kho đề hiện có. Với IELTS, các nút Viết và Nói mở bài tự luyện theo kỹ năng. Điểm tốt nhất từng phần được lưu trên trình duyệt.
- Chạy kiểm thử bằng `python -X utf8 scores-test.py` khi máy chủ cục bộ đang chạy.

## GitHub Pages

Trang công khai dùng nhánh gh-pages với đường dẫn dạng #/hoc. Không có máy chủ Node.js trên Pages, do đó tài khoản, đồng bộ, nhóm và chấm AI chỉ dùng trên bản có máy chủ. Dữ liệu học trên localhost và trang công khai được lưu riêng.
Để cập nhật từ dev đã commit, tạo worktree bằng `git worktree add .test-tools/pages/english_learning gh-pages` nếu chưa có. Nếu media thay đổi, đồng bộ bằng `git -C .test-tools/pages/english_learning restore --source=dev --staged --worktree -- audio photos`. Chạy `python -X utf8 build-pages.py`, kiểm tra các tệp thay đổi trong worktree rồi commit và đẩy nhánh gh-pages. Chỉ đưa tệp công khai vào worktree này.

## Không gian cá nhân

Từ trang chủ chọn **Không gian cá nhân** hoặc **Cá nhân** ở thanh dưới điện thoại. Dùng Ctrl+K hoặc Command+K để tìm bài. Trang Node dùng `/goc-hoc`, bản tĩnh dùng `#/goc-hoc`.

- Bộ 2.000 câu lấy các cặp song ngữ đã có, giữ thông tin nguồn từng câu. Trình đọc chia 10 câu mỗi bộ. Bộ 200 đoạn nghe tái sử dụng 164 câu thu sẵn của thẻ ảnh.
- 78 chủ đề ảnh là phần thực hành bổ sung cho 42 bài nền tảng. Hội thoại theo vai trích từ đề TOEIC, có thể tiết lộ nội dung thi. Thư viện đọc dẫn tới các bài kỹ năng hiện có.
- 400 mẫu kết hợp ngắn nằm riêng với 600 bài cấu trúc. 5.000 câu luyện điền từ được tạo từ ví dụ thẻ, ưu tiên TOEIC. Câu điền giới từ là một tập con. Phương án được tạo tự động, nên cần đối chiếu lại khi có nhiều đáp án tự nhiên.
- Dữ liệu `word-groups.json` đi kèm giấy phép Princeton WordNet. Tạo lại bằng `python -X utf8 build-word-groups.py` với WordNet 3.0 ở `.test-tools/wn.zip` và thư mục dictionary. Dữ liệu âm lấy từ CMUdict, xem CMU-LICENSE.txt. Kho từ mở rộng đọc từng tệp dictionary theo chữ cái, xem dictionary/ATTRIBUTION.txt.
- Xuất JSON trước khi chuyển trình duyệt. Chỉ nhập bản sao của mình. Khôi phục sẽ thay toàn bộ tiến độ Lingo cục bộ thuộc phạm vi bản sao, gồm các đề, bài viết và ghi chú. Không sao lưu bản ghi mic tạm, mật khẩu hay khóa API. Thiết bị và địa chỉ web khác nhau lưu riêng. Báo lỗi từ Ghi chú chỉ lưu cục bộ.
- Trình đọc, bài nghe mới dùng giọng tổng hợp của thiết bị khi không có bản thu. Bộ nhớ đệm cơ bản lưu giao diện và WordNet. Tải gói phương tiện riêng để dùng ảnh và âm thanh ngoại tuyến.
- Kiểm thử bằng `python -X utf8 desk-test.py http://localhost:4411/` hoặc truyền URL gốc của bản tĩnh. Kiểm thử dùng hồ sơ Chrome tạm, bao gồm thao tác khôi phục JSON.

## Luyện tập và kiểm tra bản xuất bản

- Trang chủ và Không gian cá nhân có Tạo đề, Thử thách hôm nay, Sổ tay, Tiến bộ và Tuỳ chỉnh. Trình duyệt lưu tối đa sáu bài luyện nhanh gần đây theo tiêu đề. Mở bộ mới cùng tên sẽ thay bản đang dở. Thời gian đếm ngược vẫn chạy khi đóng hộp thoại.
- Đề 11–20 mỗi kỳ thi phối lại các nhóm của đề 1–10. Mỗi nhóm giữ nguyên câu, nguồn âm thanh, vị trí và đáp án. Không dùng kết quả các đề phối lại như một lần thi độc lập để đánh giá năng lực. Chỉ số TOEIC nội suy 5–495 mỗi phần là quy ước luyện tập. Điểm IELTS tham khảo được hiển thị theo các mốc Nghe và Đọc.
- 5.000 cặp song ngữ dùng câu của Lingo và Tatoeba, có ghi nguồn từng câu. Có 500 đoạn nghe, 1.000 cặp âm CMUdict và 3.000 thẻ ảnh. 600 bài vận dụng và 600 mẫu mở rộng tái sử dụng ngữ cảnh đã có. Mức A1–C2 của 12 bài song ngữ do người biên soạn ước lượng.
- Sổ tay nhập TXT, CSV, TSV, XLSX dưới 500 KB. Với XLSX dùng sheet1.xml, dữ liệu văn bản ở cột A và B, bỏ qua công thức. Để lưu PDF, chọn in trong trình duyệt. Dịch nguyên câu hoạt động với các cặp có sẵn. Nhắc học cần trang đang mở, có tương tác và quyền thông báo. Thống kê thời gian là ước lượng.
- Chạy python -X utf8 build-pages.py trong dev sau khi chuẩn bị worktree gh-pages. Cần Node, Chrome, Python và Playwright. Bản dựng chạy desk-test.py, study-test.py và section-test.py trên máy chủ thử nghiệm cục bộ trước khi phát hành. Không đẩy nếu có lỗi. Dùng thêm evidence-test.py, plus-test.py, retry-test.py để kiểm tra chấm điểm và dẫn chứng.
