# Theo dõi các đợt nâng cấp Lingo

## Kiểm tra trước khi xuất bản

Chạy `python -X utf8 build-pages.py` với worktree gh-pages theo README. Bốn bộ kiểm thử kiểm tra gói tĩnh ở đường dẫn con. Bài kiểm thử của đợt này dùng Chrome với chiều rộng 320 px, tạo PDF mẫu trong bộ nhớ, thử tải lại thẻ FSRS, mở tám lượt cùng tên và chuyển câu bằng bàn phím.

## Phạm vi đã kiểm tra và phần còn mở

| Đợt | Đã có trong mã | Phần cần tiếp tục |
| --- | --- | --- |
| 1 | Tách lượt làm dở và khóa câu sai, lọc dự báo, sao lưu trình duyệt, kiểm thử khi đẩy dev | Đã kiểm thử hoàn tác khi vượt hạn mức lưu trữ trên Chrome, cần kiểm tra trên điện thoại thật |
| 2 | Kiểm tra đáp án trắc nghiệm khớp duy nhất trong mỗi câu, 1.100 câu có phương án và giải thích viết riêng, 5.000 câu khác nhau sau khi che đáp án, cố định lựa chọn nhiễu tự động | Duyệt thủ công 3.900 câu còn lại từ câu 1.101 (bộ 56), thay các phần lặp của đề 3–10 |
| 3 | 12 chủ đề Speaking có cả ba phần và ghi chú riêng, 26 bài ngắn kèm câu hỏi, 40 động từ bất quy tắc có IPA, năm bài luận đối chiếu trên cùng đề Opinion với mục tiêu Band 5–9 | Đề phân cấp A1–C2 đầy đủ, bộ bài mẫu theo band cho các dạng Writing khác, mở rộng các dạng nghe và nói |
| 4 | Nhập TXT/PDF có chữ, từ điển, đối chiếu câu có sẵn, nghe một lượt, phím tắt, lưu đánh dấu trong lượt thi, xuất báo cáo | Đã thêm thi liên tục, dịch cục bộ khi trình duyệt hỗ trợ và gợi ý ngữ pháp theo quy tắc. Cần kiểm tra dịch trên thiết bị hỗ trợ và mở rộng phân tích ngữ cảnh |
| 5 | FSRS cho thẻ, nhập xuất văn bản hai cột, phòng nghe lặp A–B, phụ đề SRT/VTT tự dừng, lịch riêng cho thẻ hay sai | Đã ước lượng mốc theo khoảng lặng. Chưa nhận dạng ranh giới câu từ lời nói |
| 6 | 10.000 câu song ngữ khác nhau theo khóa chuẩn hóa, 1.000 đường dẫn nghe khác nhau từ kho hiện có và 24 bài đọc song ngữ A1–C2 | 6.000 thẻ ảnh đã duyệt, 150.000 mục từ, 300 truyện phân cấp, 30 đề độc lập mỗi kỳ thi, mỗi khóa 300 nghe, 300 đọc và 200 viết |
| 7 | Phân trang, tìm bộ theo từ hoặc nghĩa, lọc bộ đã biên tập, biểu đồ thời gian học, lịch sử tìm kiếm, nền ấm và điều khiển một tay trong phòng thi, tải PDF.js theo nhu cầu, tìm và quản lý thẻ, từ, trích đoạn, bài dở, bài luận, ghim và ghi chú trong mục Đã lưu | Đồng bộ bố cục toàn bộ màn hình, tối ưu tải các kho dữ liệu lớn |

Đếm đề độc lập tách riêng đề phối lại. Các câu và tệp âm thanh đã dùng trong phần khác được ghi nhận là mở rộng phạm vi luyện tập. Chỉ đưa thẻ mới vào kho hình ảnh sau khi kiểm tra nghĩa, quyền sử dụng và ảnh thực tế.
