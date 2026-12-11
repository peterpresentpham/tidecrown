# Công nghệ — luật và giao diện hiện hành

Cập nhật 20/11/2026. Bản chạy có **24 công nghệ trong một cây liền mạch**: một gốc chung (Bộ lạc) và 6 nhánh mọc ra từ gốc. Có 23 loại quân. Mọi nhánh đều học được trong cùng một ván, và không có lựa chọn nào khóa vĩnh viễn nhánh khác.

## Nguyên tắc thiết kế

1. **Một cây, một gốc.** Mọi phe biết sẵn *Bộ lạc* từ lượt đầu (lính chùy, nông trại, làm ruộng). Mỗi nhánh bắt đầu từ gốc.
2. **Mỗi nút đúng một điều kiện, trong cùng nhánh.** Không có điều kiện chéo nhánh hay điều kiện "A + B". Cấp của nút bằng số bước tính từ gốc, sâu nhất là 4 bước.
3. **Mỗi nút mở ngay một thứ dùng được**: quân, công trình, cải tạo ô hoặc hành động. Các nút chỉ cộng chỉ số đã được gộp vào nút mở khóa gần nhất (ví dụ Ngắm bắn gộp vào Nỏ, Triển khai máy gộp vào Trebuchet, Đổ bộ gộp vào Chiến hạm nặng).
4. **Tối đa một công trình giữa nghiên cứu và tuyển quân.** Đã bỏ chuỗi Lò rèn → Lò rèn sắt → Xưởng thép và Cảng → Xưởng đóng tàu. Bộ binh kim loại tuyển ở Lò rèn, mọi kỵ binh ở Chuồng ngựa, mọi tàu ở Cảng, máy công thành và công binh ở Xưởng công thành.
5. **Không phải học hết để thắng.** Chuyên sâu hai hoặc ba nhánh phải cạnh tranh được với học rộng. Quân cũ vẫn giữ vai trò (chùy rẻ để chiếm thành, cung rẻ hơn nỏ).
6. Nghiên cứu chỉ mở quyền tuyển/xây/hành động, không tự nâng quân. Nâng một quân lên loại kế tiếp là lệnh riêng, làm ở gần thành mình.

## Sơ đồ

```
                ┌─ Kinh tế:        Thương mại ─ Thâm canh ─ Thủy lợi
                ├─ Gỗ & cung:      Nghề gỗ ─ Cung thuật ─┬─ Kiểm lâm
                │                                        └─ Nỏ
   Bộ lạc ──────┼─ Mỏ & bộ binh:   Khai khoáng ─ Luyện kim ─ Rèn sắt ─ Luyện thép
   (có sẵn)     ├─ Ngựa & kỵ binh: Trinh sát ─ Thuần ngựa ─┬─ Kỵ xạ
                │                                           └─ Kỵ sĩ ─ Thiết kỵ
                ├─ Đá & công thành: Xây đá ─ Công thành ─┬─ Tháp canh
                │                                        └─ Trebuchet
                └─ Hàng hải:       Hàng hải ─ Đi biển ─ Chiến hạm nặng
```

## Giao diện cây công nghệ

Toàn bộ cây vẽ trong một hình: thẻ gốc ở bên trái, căn giữa theo chiều dọc. Mỗi nhánh có một nhãn trên "thân cây" và một dải nền màu riêng; các thẻ chạy sang phải theo cấp. Mọi điều kiện đều là mũi tên thật, không còn chữ "Cần …" thay cho mũi tên. Bấm nhãn nhánh hoặc tab để làm mờ các nhánh khác. Bố cục ở [researchGraph.ts](../src/ui/researchGraph.ts), giao diện ở [ResearchPanel.tsx](../src/ui/ResearchPanel.tsx).

Màu trạng thái thẻ: xanh sáng là nghiên cứu được; viền xanh là chờ hoặc thiếu tài nguyên; vàng là đang nghiên cứu; xanh dương là đã học; tối là chưa mở. Chọn một thẻ làm sáng đường từ gốc tới nó. Khung bên phải liệt kê tác dụng, giá, thứ được mở khóa và lộ trình còn phải học.

Engine và giao diện dùng chung `researchStatus`, nên thẻ sáng luôn khớp với quyền thực thi.

## Giá và thời gian

| Cấp | Vàng | Số lượt |
| --- | ---: | ---: |
| Gốc | — | có sẵn |
| I | 6 | 2 |
| II | 12 | 2 |
| III | 24 | 3 |
| IV | 40 | 4 |

Nhánh Đá & công thành và Hàng hải từ cấp II thêm 6 gỗ; nghiên cứu không tốn đá hay lương. Trả phí khi bắt đầu; mỗi phe chỉ chạy một nghiên cứu một lúc. Nguồn: [balance.ts](../src/data/balance.ts), [technologies.ts](../src/data/technologies.ts).

## Toàn bộ công nghệ

| Mã | Công nghệ | Nhánh | Cấp | Điều kiện | Giá | Tác dụng |
| --- | --- | --- | --- | --- | --- | --- |
| O0 | Bộ lạc | Khởi đầu | Gốc | — | Có sẵn | Khởi đầu: lính chùy, nông trại và làm ruộng. |
| E1 | Thương mại | Kinh tế | 1 | Bộ lạc | 6 vàng · 2 lượt | Mở chợ (+4 vàng, thưởng theo thành nối đường) và làm đường: đi đường tốn 0.5 bước/ô. |
| E2 | Thâm canh | Kinh tế | 2 | Thương mại | 12 vàng · 2 lượt | Mở kho lương (+1 lương, bỏ 1 lương duy trì thành) và ruộng thâm canh; giảm 20% lương nâng thành. |
| E3 | Thủy lợi | Kinh tế | 3 | Thâm canh | 24 vàng · 3 lượt | Mở mạng tưới: ruộng tưới được thưởng theo ruộng kề, tối đa +3 lương/ô. |
| R1 | Nghề gỗ | Gỗ & cung | 1 | Bộ lạc | 6 vàng · 2 lượt | +1 gỗ/làng; mở xưởng gỗ, khai thác rừng (+4 gỗ/ô) và trồng rừng. |
| R2 | Cung thuật | Gỗ & cung | 2 | Nghề gỗ | 12 vàng · 2 lượt | Mở cung thủ tầm 2 ô. |
| R3 | Kiểm lâm | Gỗ & cung | 3 | Cung thuật | 24 vàng · 3 lượt | Mở kiểm lâm đi rừng nhanh, bắn rồi dùng bước còn lại để rút. |
| R4 | Nỏ | Gỗ & cung | 3 | Cung thuật | 24 vàng · 3 lượt | Mở xưởng cơ khí (+2 gỗ) và lính nỏ xuyên 2 giáp; nỏ được Ngắm bắn: bỏ bước đi để xuyên thêm 2 giáp. |
| I1 | Khai khoáng | Mỏ & bộ binh | 1 | Bộ lạc | 6 vàng · 2 lượt | Xây mỏ trên đồi: +3 đá/ô. |
| I2 | Luyện kim | Mỏ & bộ binh | 2 | Khai khoáng | 12 vàng · 2 lượt | Mở lò rèn, lính khiên (Giữ trận chống tên) và lính giáo chống kỵ binh. |
| I3 | Rèn sắt | Mỏ & bộ binh | 3 | Luyện kim | 24 vàng · 3 lượt | Mở kiếm binh và thương binh dài (Dựng thương chặn xung phong) tại lò rèn. |
| I4 | Luyện thép | Mỏ & bộ binh | 4 | Rèn sắt | 40 vàng · 4 lượt | Mở bộ binh giáp nặng giữ tuyến, tuyển tại lò rèn. |
| C1 | Trinh sát | Ngựa & kỵ binh | 1 | Bộ lạc | 6 vàng · 2 lượt | Mở trinh sát bộ: 3 bước, tầm nhìn 4 ô. |
| C2 | Thuần ngựa | Ngựa & kỵ binh | 2 | Trinh sát | 12 vàng · 2 lượt | Mở chuồng ngựa, kỵ binh nhẹ vòng sườn và đồng cỏ (+3 lương/ô). |
| C3 | Kỵ xạ | Ngựa & kỵ binh | 3 | Thuần ngựa | 24 vàng · 3 lượt | Mở cung kỵ: bắn rồi rút bằng bước còn lại. |
| C4 | Kỵ sĩ | Ngựa & kỵ binh | 3 | Thuần ngựa | 24 vàng · 3 lượt | Mở kỵ sĩ xung phong khi chạy đủ 2 ô đất trống. |
| C5 | Thiết kỵ | Ngựa & kỵ binh | 4 | Kỵ sĩ | 40 vàng · 4 lượt | Mở kỵ sĩ giáp nặng và Paladin (dùng hành động và 3 lương để cứu chữa đồng minh). |
| S1 | Xây đá | Đá & công thành | 1 | Bộ lạc | 6 vàng · 2 lượt | Mở mỏ đá (+5 đá/ô) và tường thành: tối đa công sự +20. |
| S2 | Công thành | Đá & công thành | 2 | Xây đá | 12 vàng · 6 gỗ · 2 lượt | Mở xưởng công thành, máy bắn đá (phá 6 công sự/đòn) và ballista chống giáp. |
| S3 | Tháp canh | Đá & công thành | 3 | Công thành | 24 vàng · 6 gỗ · 3 lượt | Tháp có tầm nhìn 3; tự bắn một địch đang thấy ở đầu lượt, tốn 1 vàng duy trì. |
| S4 | Trebuchet | Đá & công thành | 3 | Công thành | 24 vàng · 6 gỗ · 3 lượt | Mở trebuchet tầm 4 và công binh (sửa máy/thành, làm cầu); máy được triển khai để tăng tầm. |
| N1 | Hàng hải | Hàng hải | 1 | Bộ lạc | 6 vàng · 2 lượt | Mở cảng, thuyền trinh sát ven bờ và tàu vận tải 6 chỗ. |
| N2 | Đi biển | Hàng hải | 2 | Hàng hải | 12 vàng · 6 gỗ · 2 lượt | Tàu được đi xa bờ; mở chiến hạm tầm 2 tuyển tại cảng. |
| N3 | Chiến hạm nặng | Hàng hải | 3 | Đi biển | 24 vàng · 6 gỗ · 3 lượt | Mở chiến hạm ballista tầm 3; đổ bộ không còn bị −1 giáp. |

## Dữ liệu phát triển và kiểm tra

Save schema 9 (`nation-tech-v9`). Đổi cây công nghệ là đổi luật có trạng thái lưu, nên schema được tăng và ván cũ không được chuyển sang.

Kiểm thử ([research-graph.test.ts](../tests/research-graph.test.ts), [technology-roles.test.ts](../tests/technology-roles.test.ts), [research.test.ts](../tests/research.test.ts)) kiểm tra:
- chỉ có một gốc;
- mỗi nút có đúng một điều kiện cùng nhánh, cấp bằng độ sâu, tối đa 4 bước;
- bố cục không chồng thẻ và mũi tên luôn chỉ sang phải;
- mỗi nút mở một thứ dùng được thật;
- học được đủ 24 nút trong một ván;
- lưu/đọc đúng schema mới.
