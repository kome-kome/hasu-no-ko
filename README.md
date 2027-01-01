# はすの子とことば

蓮のつぼみの子に言葉を教えて育てる、日本語の文を組み立てるゲームです。日本で暮らし、働くベトナム人のために作っています。

**遊ぶ**: https://kome-kome.github.io/hasu-no-ko/

- 言葉のカードを並べて、その場に合う文を作ります。語順は、自然なら何通りでも正解です。順番を間違えると、動かすカードに色が付きます。並べたカードは、引っぱって動かせます
- 始める難しさを自分で選べます。その後は、正解率に合わせて N5 から N1 の7段で文が変わります（設定でも変えられます）
- 分からないときは「Tiếng Việt」を押すと、ベトナム語の意味と解説が出ます
- 部屋の「ことばのけいこ」では、N5 から N1 の文法585項目と言葉700語を、10問ずつ練習できます。空いた所に入る言葉を4つから選ぶ形と、文を並べる形があります。間違えた文だけが、次の日から「朝のひとこと」に出ます
- 次の日からは毎日、前に教えた文を思い出す「朝のひとこと」が3文あります。思い出すたびに、並べる → 聞いて意味を選ぶ → 聞いて並べる → 見ないで言う、と難しくなります（1・3・7・14・30日あけて出ます。予定の無い日は、おさらいが出ます）
- 3文が終わると、その文の漢字の読みを、かなの葉を並べて答えます。「か」と「が」・小さい字・のばす音の、まぎらわしい葉が混ざっています
- 教えた文は、ことば帳の「池」で蓮の花になります。思い出すたびに、葉 → つぼみ → 咲きかけ → 満開と育ちます。間違えても休んでも、小さくなりません。開いた日は、暦に印が付きます
- 声を聞けない所では「今は聞けない」を押すと、並べる形に変わります。声に出して言うときも、録音はしません
- ホーム画面に追加すると、アプリのように開けて、圏外でも遊べます
- 記録は端末の中だけに残ります。名前も記録も、外へ送りません
- 訳がおかしいときは、ことば帳か[全文の一覧](https://kome-kome.github.io/hasu-no-ko/review.html)で「Báo lỗi dịch」を押すと、文の番号と今の訳が入った Google フォームが開きます（付けた名前は入りません）

## Tiếng Việt

Bé Sen là trò chơi ghép câu tiếng Nhật dành cho người Việt đang sống và làm việc tại Nhật. Bạn dạy bé sen nói bằng cách xếp các thẻ từ thành câu.

**Chơi**: https://kome-kome.github.io/hasu-no-ko/

- Bạn tự chọn trình độ để bắt đầu. Sau đó câu sẽ dễ hơn hoặc khó hơn (N5 đến N1) tuỳ theo tỉ lệ trả lời đúng
- Khi không hiểu, nhấn “Tiếng Việt” để xem nghĩa và giải thích
- Trong mục “ことばのけいこ” ở phòng của bé, bạn có thể luyện 585 mẫu ngữ pháp và 700 từ vựng từ N5 đến N1, mỗi lượt 10 câu: chọn từ điền vào chỗ trống hoặc xếp thẻ thành câu. Chỉ những câu bạn làm sai mới xuất hiện lại từ ngày hôm sau
- Từ ngày hôm sau, mỗi ngày có 3 câu để ôn lại. Mỗi lần nhớ được, câu sẽ khó hơn: xếp thẻ → nghe rồi chọn nghĩa → nghe rồi xếp thẻ → tự nói mà không nhìn
- Sau 3 câu, bạn xếp các lá chữ kana để trả lời cách đọc chữ Hán trong những câu đó. Có những lá dễ nhầm như “か” và “が”, chữ nhỏ và âm dài
- Mỗi câu đã dạy trở thành một bông sen trong “ao” của ことば帳. Mỗi lần nhớ được câu, hoa sẽ lớn lên: lá → nụ → hé nở → nở rộ. Nhầm hay nghỉ vài ngày thì hoa cũng không nhỏ lại. Những ngày bạn mở trò chơi được đánh dấu trên lịch
- Khi không nghe được, nhấn “Không nghe được” để chuyển sang xếp thẻ. Trò chơi không ghi âm giọng của bạn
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
| `data/` | 物語・文・訳。物語は1話が1ファイル (`ep1.js`)、けいこは段ごとに文法 (`bun-n5.js`) と言葉 (`kotoba-n5.js`) |
| `rules/` | 正誤、段の上げ下げ、復習、保存。画面には触らない |
| `view/` | 画面、絵、声、音 |
| `test/` | テスト |

`main` に push すると、GitHub が `tools/check.py` を走らせ、通ったときだけ公開します。落ちたときは、前の版が公開されたままです。

**1.5.0 で記録の形を変えました (`rules/save.js` の `REV` が 2)。公開したあとは、1.4.1 より前に戻さないでください。** 古い版は新しい記録を読めず、遊ぶ人がはじめからになります。不具合は、番号を上げて直します。

1.8.0 で足したけいこの点 (`keiko`) は、項目が1つ増えただけなので、`REV` は上げていません。1.7.0 は知らない項目を無視して読めるので、中身を 1.7.0 に戻しても記録は残ります。`REV` を上げるのは、前からある項目の形を変えるときだけです。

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

### けいこの文の書き方

`data/bun-n5.js` (文法) と `data/kotoba-n5.js` (言葉) は、次の1行が1つの文です。

```
['カード|*空けるカード|…', 'ちがうカード|ちがうカード|ちがうカード', '訳', 'かかり方']
```

- 文法は `['文法', '解説', 1文目, 2文目]` の5項目で、言葉は `['題', '題の訳', ['言葉', '解説', 文], …]` の10語で、1つのまとまり (10問) になります
- `*` を付けたカードが、穴うめで空きます。ちがうカードは3枚とも、そこに入れたら必ず間違いになるものにします。並べる形では、同じカードを前から1〜3枚 (段で決まる) 混ぜます。まぎらわしいものから書きます
- **足すときは、新しいまとまりを末尾に足します。** 番号は並び順で決まり、遊ぶ人の記録に残るので、途中に入れたり、順番を入れかえたりしません
- 入れる文法の一覧は `test/list.js` にあります。1つでも文が無いと、公開が止まります
- JLPT の出題範囲は公表されていません。段は、学習サイトの一覧をくらべて決めた目安です。例文・訳・解説は、どれもここで書いたものです
