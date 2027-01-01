# はすの子とことば

蓮のつぼみの子に言葉を教えて育てる、日本語の文を組み立てるゲームです。日本で暮らし、働くベトナム人のために作っています。

**遊ぶ**: https://kome-kome.github.io/hasu-no-ko/

- 言葉のカードを並べて、その場に合う文を作ります。語順は、自然なら何通りでも正解です。順番を間違えると、動かすカードに色が付きます。並べたカードは、引っぱって動かせます
- 始める難しさを自分で選べます。その後は、正解率に合わせて N5 から N1 の7段で文が変わります（設定でも変えられます）
- 分からないときは「Tiếng Việt」を押すと、ベトナム語の意味と解説が出ます
- 次の日に開くと、前に教えた文を思い出す「朝のひとこと」があります。3文ずつで、続けることもできます
- ホーム画面に追加すると、アプリのように開けて、圏外でも遊べます
- 記録は端末の中だけに残ります。名前も記録も、外へ送りません
- 訳がおかしいときは、ことば帳か[全文の一覧](https://kome-kome.github.io/hasu-no-ko/review.html)で「Báo lỗi dịch」を押すと、文の番号と今の訳が入った Google フォームが開きます（付けた名前は入りません）

## Tiếng Việt

Bé Sen là trò chơi ghép câu tiếng Nhật dành cho người Việt đang sống và làm việc tại Nhật. Bạn dạy bé sen nói bằng cách xếp các thẻ từ thành câu.

**Chơi**: https://kome-kome.github.io/hasu-no-ko/

- Bạn tự chọn trình độ để bắt đầu. Sau đó câu sẽ dễ hơn hoặc khó hơn (N5 đến N1) tuỳ theo tỉ lệ trả lời đúng
- Khi không hiểu, nhấn “Tiếng Việt” để xem nghĩa và giải thích
- Thêm vào màn hình chính để mở nhanh như ứng dụng và chơi được cả khi không có mạng
- Dữ liệu chỉ được lưu trong máy của bạn, không gửi đi đâu cả

Bản dịch tiếng Việt đang được kiểm tra. Nếu thấy câu nào lạ, hãy nhấn “Báo lỗi dịch” ở câu đó, trong ことば帳 hoặc trong [danh sách tất cả các câu](https://kome-kome.github.io/hasu-no-ko/review.html). Một biểu mẫu Google sẽ mở ra với số câu và bản dịch hiện tại (không có tên bạn đã đặt).

## 作る人へ

ビルドも外部の部品もありません。Python があれば動きます。

```
python tools/serve.py 8770
```

- 遊ぶ: http://localhost:8770/index.html （`?day=2027-01-01` を付けると、その日として開く）
- テスト: http://localhost:8770/test.html （`python tools/check.py` なら、公開してよいかを1回で確かめられる。Edge か Chrome が要る）
- 全文と訳の一覧: http://localhost:8770/review.html
- 圏外で開くしくみは、localhost では `?app` を付けたときだけ動く

| 場所 | 中身 |
|---|---|
| `data/` | 物語・文・訳。1話が1ファイル |
| `rules/` | 正誤、段の上げ下げ、復習、保存。画面には触らない |
| `view/` | 画面、絵、声、音 |
| `test/` | テスト |

`main` に push すると、GitHub が `tools/check.py` を走らせ、通ったときだけ公開します。落ちたときは、前の版が公開されたままです。

**公開するときは `version.js` の番号を上げます。** 上げないと、一度でも開いた人に新しい内容が届きません。届いた版は、部屋にいるときに自動で入れかわります。ファイルを足したら `sw.js` の一覧にも書きます。どちらも、忘れると公開が止まります。

訳の間違いを受け取るフォームは、`view/report.js` の `FORM` に書きます。Google フォームの「事前入力したリンク」を、番号の欄に `NO`、今の訳の欄に `NOW` と入れて取ったものです。

### 文の書き方

`data/ep1.js` のような1行が、1つの文です。

```
['文法', 'カード|カード|…', 'まぎらわしいカード>勘違いのせりふ>その訳|…', '訳', '解説', 'かかり方']
```

- 漢字には `漢字[かんじ]` の形でふりがなを付けます
- まぎらわしいカードは、入れると文法が間違いになるか、場面に合わなくなるものだけにします
- かかり方は、最後以外のカードが何番目のカードにかかるかを、0から数えて並べたものです。省くと、となりへ順にかかり、正解は1通りになります。`/` で区切ると、何通りも書けます
