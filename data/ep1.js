// 1話 引っ越してきた日
Data.ep({
  title: '引[ひ]っ越[こ]してきた日[ひ]', vi: 'Ngày chuyển đến',
  scenes: [
    {
      title: 'はじめてのあいさつ', bg: 'street',
      A: {
        with: 'kame',
        before: [
          ['', '遠[とお]くの池[いけ]から、{name}が町[まち]に引[ひ]っ越[こ]してきました。', 'Từ một cái ao xa xôi, {name} vừa chuyển đến thị trấn này.'],
          ['kame', 'おや、新[あたら]しい人[ひと]だね。こんにちは。', 'Ồ, người mới đây mà. Chào cháu.'],
          ['me', 'あ、あの……えっと……', 'Dạ, ờ… ừm…', 'flustered'],
        ],
        want: ['大家[おおや]さんに、はじめてのあいさつをしたい。', 'Muốn chào bác chủ nhà lần đầu gặp mặt.'],
        set: {
          N5: ['〜から来[き]ました', 'はじめまして、|池[いけ]から|来[き]ました', '池[いけ]に>ここが、池[いけ]？ お水[みず]は どこ？>Đây là ao à? Nước đâu rồi?', 'Rất vui được gặp bác. Cháu đến từ một cái ao.', '「から」 = từ (nơi xuất phát). 「に」 = đến (nơi đến).'],
          N4: ['〜と言[い]います', 'きのう|引[ひ]っ越[こ]してきた|{name}と|言[い]います', '引[ひ]っ越[こ]します>また引[ひ]っ越[こ]すの？ 来[き]たばかりなのに……>Lại chuyển nhà nữa à? Vừa mới đến mà…', 'Cháu tên là {name}, mới chuyển đến hôm qua ạ.', 'Động từ thể thường đứng ngay trước danh từ để bổ nghĩa cho nó: 引っ越してきた + tên. Tiếng Việt thì ngược lại, phần bổ nghĩa đứng sau.'],
          N3a: ['〜たばかり', 'きのう|引[ひ]っ越[こ]してきた|ばかりの|{name}です', 'だけの>引[ひ]っ越[こ]すだけ？ すぐ帰[かえ]っちゃうの？>Chỉ chuyển đến thôi à? Rồi về ngay sao?|ばかりに', 'Cháu là {name}, vừa mới chuyển đến hôm qua ạ.', '「động từ thể た + ばかり」 = vừa mới… Khi đứng trước danh từ thì thêm の: ばかりの + danh từ.'],
          N3b: ['〜ことになりました', 'このたび、|こちらに|住[す]む|ことに|なりました', '住[す]んだ>もう住[す]み終[お]わったの？ じゃあ、さようなら？>Ở xong rồi à? Vậy là tạm biệt sao?|ことが', 'Từ nay cháu sẽ sống ở đây ạ.', '「thể từ điển + ことになりました」 = đã được quyết định là sẽ… Đây là cách báo tin khiêm tốn, không nhấn mạnh ý muốn của mình.', '2234'],
          N2a: ['〜にあたり', '引[ひ]っ越[こ]しに|あたり、|一言[ひとこと]|ごあいさつに|伺[うかが]いました', 'つれて、|いらっしゃいました>えらい人[ひと]が、いらっしゃったの？ どこ、どこ？>Có người quan trọng đến à? Đâu, đâu?', 'Nhân dịp chuyển đến, cháu xin sang chào bác một lời ạ.', '「danh từ / động từ thể từ điển + にあたり」 = nhân dịp, khi bắt đầu một việc quan trọng. Nói về mình thì dùng 伺う (khiêm nhường), không dùng いらっしゃる.', '1434'],
          N2b: ['〜次第[しだい]です', 'こちらで|お世話[せわ]に|なりたく、|ごあいさつに|伺[うかが]った|次第[しだい]です', '次第[しだい]に>だんだん、あいさつするの？ 少[すこ]しずつ？>Chào từ từ à? Mỗi lần một chút?|なっても、|お世話[せわ]が', 'Từ nay cháu mong được bác giúp đỡ, nên cháu xin đến chào ạ.', '「thể thường + 次第です」 ở cuối câu = chính vì vậy nên…, cách giải thích lý do rất trang trọng. 「次第に」 lại có nghĩa là dần dần.', '12445'],
          N1: ['〜かたがた', 'ごあいさつ|かたがた、|お顔[かお]を|拝見[はいけん]しに|参[まい]りました', 'ご覧[らん]になりに>えっ、見[み]られちゃうの？ はずかしい……>Ơ, mình sẽ bị ngắm à? Ngại quá…|ごとく、|参[まい]られました', 'Cháu đến để chào hỏi, nhân thể xin được gặp bác ạ.', '「danh từ + かたがた」 = nhân thể, kết hợp với việc… (trang trọng). 拝見する và 参る là khiêm nhường, dùng cho hành động của mình.', '1434'],
        },
        after: [
          ['kame', 'ていねいだね。わたしは大家[おおや]だよ。よろしくね。', 'Lễ phép quá nhỉ. Bác là chủ nhà ở đây. Rất vui được gặp cháu.'],
          ['me', '通[つう]じた……！', 'Bác ấy hiểu rồi…!', 'happy'],
        ],
      },
      B: {
        with: 'suzume',
        before: [
          ['', 'となりのドアが開[あ]いて、すずめさんが顔[かお]を出[だ]しました。', 'Cửa nhà bên cạnh mở ra, chị Sẻ ló mặt ra.'],
          ['suzume', 'あら、どなた？', 'Ồ, ai đấy nhỉ?'],
          ['me', 'えっと、さっきの言[い]い方[かた]で……', 'Ừm, dùng cách nói lúc nãy…', 'shy'],
        ],
        want: ['となりのすずめさんにも、自分[じぶん]のことを伝[つた]えたい。', 'Muốn giới thiệu bản thân với chị Sẻ nhà bên.'],
        set: {
          N5: ['〜から来[き]ました', '遠[とお]い|所[ところ]から|来[き]ました', '所[ところ]で', 'Em đến từ một nơi xa.', '「から」 = từ (nơi xuất phát). 「で」 = tại (nơi xảy ra hành động), không đi với 来る theo nghĩa này.'],
          N4: ['〜と言[い]います', '今日[きょう]から|となりに|住[す]む|{name}と|言[い]います', '住[す]んで', 'Em tên là {name}, từ hôm nay sẽ sống ở nhà bên cạnh ạ.', 'Trước danh từ dùng thể thường (住む), không dùng thể て (住んで).', '2234'],
          N3a: ['〜たばかり', '昨日[きのう]の夜[よる]、|となりの|部屋[へや]に|着[つ]いた|ばかりです', '着[つ]く|だけです', 'Em vừa mới đến phòng bên cạnh tối qua ạ.', '', '3234'],
          N3b: ['〜ことになりました', 'となりの|部屋[へや]を|借[か]りる|ことに|なりました', '貸[か]す|借[か]りた', 'Em sẽ thuê phòng bên cạnh ạ.', '借りる = thuê, mượn; 貸す = cho thuê, cho mượn. Trước ことになりました dùng thể từ điển.'],
          N2a: ['〜にあたり', '新[あたら]しい|生活[せいかつ]を|始[はじ]めるに|あたり、|ごあいさつに|来[き]ました', 'つれて、|始[はじ]めたに', 'Nhân dịp bắt đầu cuộc sống mới, em xin sang chào chị ạ.', '', '12355'],
          N2b: ['〜次第[しだい]です', '今後[こんご]|お付[つ]き合[あ]い|いただきたく、|お声[こえ]を|おかけした|次第[しだい]です', '次第[しだい]に|いただいても、|おかけになった', 'Em mong từ nay được chị giúp đỡ, nên mới bắt chuyện ạ.', 'おかけした là khiêm nhường (mình làm), おかけになった là tôn kính (người khác làm). 「次第です」 giải thích lý do một cách trang trọng.', '12445'],
          N1: ['〜かたがた', '引[ひ]っ越[こ]しの|ごあいさつ|かたがた、|お菓子[かし]を|お持[も]ちしました', 'ばかりに、|ごとく、|お持[も]ちになりました', 'Em mang chút bánh sang, nhân thể chào chị vì mới chuyển đến ạ.', '「danh từ + かたがた」 = nhân thể. お持ちする là khiêm nhường (mình mang), お持ちになる là tôn kính (người khác mang).', '1244'],
        },
        after: [
          ['suzume', 'まあ、そうなの。困[こま]ったら、いつでも言[い]ってね。', 'Ồ, vậy à. Có gì khó khăn thì cứ nói với chị nhé.'],
        ],
      },
    },
    {
      title: 'ごみの日[ひ]', bg: 'gomi',
      A: {
        with: 'kame',
        before: [
          ['', '次[つぎ]の朝[あさ]。{name}は、ごみの袋[ふくろ]を持[も]って立[た]っています。', 'Sáng hôm sau. {name} đang đứng cầm túi rác.'],
          ['me', 'この袋[ふくろ]、どうするの……？', 'Cái túi này phải làm sao đây…?', 'puzzled'],
          ['kame', 'おはよう。どうしたの？', 'Chào buổi sáng. Có chuyện gì thế?'],
        ],
        want: ['もえるごみを、いつ捨[す]てるのか知[し]りたい。', 'Muốn biết khi nào vứt rác cháy được.'],
        set: {
          N5: ['何曜日[なんようび]ですか', 'もえるごみは|何曜日[なんようび]|ですか', '何人[なんにん]>ごみは……3人[にん]？ ごみさん？>Rác thì… ba người? Anh Rác à?', 'Rác cháy được thì vứt vào thứ mấy ạ?', '何曜日 = thứ mấy. 何人 = mấy người. Từ để hỏi 何 đi kèm với đơn vị phù hợp.'],
          N4: ['〜ばいいですか', 'ごみは|何曜日[なんようび]に|出[だ]せば|いいですか', '出[だ]しても>いつ出[だ]しても、いいの？ じゃあ、毎日[まいにち]出[だ]そう！>Vứt lúc nào cũng được à? Vậy ngày nào cũng vứt!', 'Rác thì nên vứt vào thứ mấy ạ?', '「thể ば + いいですか」 đi với từ để hỏi = nên làm thế nào thì được? Dùng để xin chỉ dẫn. 「từ để hỏi + 〜ても」 = … nào cũng.', '223'],
          N3a: ['〜ばいいか', 'もえるごみは|いつ|出[だ]せば|いいか|教[おし]えてください', '出[だ]すのに>ごみを出[だ]すのに、いい服[ふく]がいるの？>Đi vứt rác mà cần mặc đồ đẹp à?|いいですか', 'Xin chỉ cho cháu nên vứt rác cháy được vào lúc nào ạ.', 'Câu hỏi nằm bên trong câu khác thì dùng thể thường + か: 「いつ出せばいいか」 + 教えてください. Không dùng です ở giữa câu.', '2234'],
          N3b: ['〜ことになっている', 'この町[まち]では、|いつ|出[だ]す|ことに|なっていますか', '出[だ]した|なりたいですか>大家[おおや]さん、何[なに]かに、へんしんしたいの？>Bác muốn biến hình thành cái gì à?', 'Ở thị trấn này, quy định vứt rác vào lúc nào ạ?', '「ことになっている」 = có quy định là… Đây không phải ý muốn của ai nên không nói ことになりたい.', '2234'],
          N2a: ['〜に従[したが]って', '決[き]まりに|従[したが]って|出[だ]したいので、|曜日[ようび]を|教[おし]えていただけますか', '従[したが]えて>決[き]まりを、家来[けらい]にするの？ 強[つよ]い！>Bắt quy định làm người hầu à? Mạnh ghê!|教[おし]えてさしあげますか', 'Cháu muốn vứt đúng theo quy định, bác cho cháu biết thứ mấy được không ạ?', '「danh từ + に従って」 = làm theo… 「〜ていただけますか」 = nhờ người khác làm cho mình một cách lịch sự.', '1244'],
          N2b: ['〜かねる', 'いつ|出[だ]すべきか、|自分[じぶん]では|判断[はんだん]しかねて|いるのですが……', '判断[はんだん]しかねない>何[なに]か悪[わる]いことを、しちゃいそうなの？>Có vẻ sắp làm chuyện gì xấu à?|出[だ]せるべきか、|あるのですが……', 'Cháu không tự quyết định được nên vứt vào lúc nào ạ…', '「thể ます bỏ ます + かねる」 = khó mà…, không thể… (lịch sự). 「かねない」 lại có nghĩa là có nguy cơ sẽ…', '1334'],
          N1: ['〜いかんで', 'ごみの|種類[しゅるい]|いかんで、|出[だ]す日[ひ]が|変[か]わる|のでしょうか', 'なくして、>ごみの種類[しゅるい]を、なくしちゃうの？ ぜんぶいっしょ？>Bỏ hết các loại rác à? Gộp chung hết sao?|いかに、|変[か]える', 'Có phải ngày vứt sẽ thay đổi tuỳ theo loại rác không ạ?', '「danh từ + いかんで」 = tuỳ thuộc vào… (văn trang trọng). Ngày tự thay đổi nên dùng tự động từ 変わる, không dùng 変える.', '12445'],
        },
        after: [
          ['kame', 'もえるごみは、月曜日[げつようび]と木曜日[もくようび]だよ。朝[あさ]8時[じ]までにね。', 'Rác cháy được thì vứt thứ Hai và thứ Năm. Trước 8 giờ sáng nhé.'],
        ],
      },
      B: {
        with: 'suzume',
        before: [
          ['me', 'びんも、あるんだけど……', 'Còn có cả chai thuỷ tinh nữa…', 'puzzled'],
          ['suzume', 'おはよう。何[なに]か探[さが]しているの？', 'Chào buổi sáng. Em đang tìm gì à?'],
        ],
        want: ['びんを捨[す]てる場所[ばしょ]を知[し]りたい。', 'Muốn biết chỗ vứt chai thuỷ tinh.'],
        set: {
          N5: ['どこですか', 'びんの|ごみ箱[ばこ]は|どこですか', 'だれですか', 'Thùng rác cho chai thuỷ tinh ở đâu ạ?', 'どこ = ở đâu, だれ = ai. 「AのB」 = B của A, từ bổ nghĩa đứng trước.'],
          N4: ['〜ばいいですか', 'びんは|どこに|捨[す]てれば|いいですか', '捨[す]てても', 'Chai thuỷ tinh thì nên vứt ở đâu ạ?', '', '223'],
          N3a: ['〜ばいいか', 'びんは|どこに|置[お]けば|いいか|わかりますか', '置[お]くのに|いいですか', 'Chị có biết nên để chai thuỷ tinh ở đâu không ạ?', 'Câu hỏi nằm bên trong câu khác thì dùng thể thường + か: 「どこに置けばいいか」 + わかりますか.', '2234'],
          N3b: ['〜ことになっている', 'このアパートでは、|びんは|どこに|置[お]く|ことになっていますか', '置[お]いた|ことになりたいですか', 'Ở chung cư này, quy định để chai thuỷ tinh ở đâu ạ?', '「ことになっている」 = có quy định là… Đây không phải ý muốn của ai nên không nói ことになりたい.', '3334'],
          N2a: ['〜に従[したが]って', 'ルールに|従[したが]って|分[わ]けたいので、|置[お]き場[ば]を|教[おし]えていただけますか', '従[したが]えて|分[わ]かれたいので、', 'Em muốn phân loại đúng theo quy định, chị chỉ cho em chỗ để được không ạ?', '「に従って」 = làm theo… 分ける = chia ra, phân loại (mình làm); 分かれる = tự tách ra.', '1244'],
          N2b: ['〜かねる', 'どこに|出[だ]すべきか、|わたしには|わかりかねて|いるのですが……', 'わかりかねない|出[だ]せるべきか、|あるのですが……', 'Em không rõ nên vứt ở đâu ạ…', '', '1334'],
          N1: ['〜いかんで', 'びんの|色[いろ]|いかんで、|置[お]く場所[ばしょ]が|違[ちが]う|のでしょうか', 'なくして、|いかに、|違[ちが]える', 'Có phải chỗ để sẽ khác nhau tuỳ theo màu chai không ạ?', '「danh từ + いかんで」 = tuỳ thuộc vào… (văn trang trọng).', '12445'],
        },
        after: [
          ['suzume', 'びんは、階段[かいだん]の下[した]の青[あお]い箱[はこ]よ。', 'Chai thuỷ tinh thì bỏ vào cái thùng màu xanh dưới cầu thang nhé.'],
        ],
      },
    },
    {
      title: 'まちがえちゃった', bg: 'gomi',
      A: {
        with: 'suzume',
        before: [
          ['', '水曜日[すいようび]の朝[あさ]。{name}は、もえるごみを出[だ]してしまいました。', 'Sáng thứ Tư. {name} lỡ đem vứt rác cháy được.'],
          ['suzume', 'ちょっと！ 今日[きょう]は、もえるごみの日[ひ]じゃないよ！', 'Này! Hôm nay không phải ngày vứt rác cháy được đâu!'],
          ['me', 'ひゃっ……！', 'Á…!', 'cry'],
        ],
        want: ['まちがえたことを、すずめさんにあやまりたい。', 'Muốn xin lỗi chị Sẻ vì đã nhầm.'],
        set: {
          N5: ['〜をまちがえました', 'すみません、|曜日[ようび]を|まちがえました', '曜日[ようび]が>曜日[ようび]が、まちがえたの？ 悪[わる]いのは曜日[ようび]だ！>Thứ trong tuần bị nhầm à? Vậy là lỗi của nó!', 'Xin lỗi, em nhầm thứ ạ.', '「を」 chỉ đối tượng của hành động (nhầm cái gì). 「が」 chỉ người thực hiện (ai nhầm).'],
          N4: ['〜てしまいました', 'すみません、|曜日[ようび]を|まちがえて|しまいました', 'みました>ためしに、まちがえてみたの？ わざと？>Thử nhầm xem sao à? Cố ý hả?', 'Xin lỗi, em lỡ nhầm thứ mất rồi ạ.', '「thể て + しまいました」 = lỡ…, thể hiện sự hối tiếc. 「てみました」 = đã thử làm.'],
          N3a: ['〜と思[おも]って', '今日[きょう]が|木曜日[もくようび]だと|思[おも]って、|出[だ]して|しまいました', '思[おも]ったのに、>なんだか、おこっているみたい。ごめんなさい、は？>Nghe như đang cáu ấy. Thế còn lời xin lỗi?|思[おも]うように、', 'Em tưởng hôm nay là thứ Năm nên lỡ vứt ra mất ạ.', '「thể thường + と思って」 = vì nghĩ rằng… nên… Danh từ thì thêm だ: 木曜日だと思って.'],
          N3b: ['〜せいで', 'わたしの|確認不足[かくにんぶそく]の|せいで、|迷惑[めいわく]を|かけて|しまいました', 'おかげで、>おかげで？ いいことがあったの？ やったー！>“Nhờ có” à? Có chuyện vui hả? Hoan hô!|受[う]けて', 'Do em không kiểm tra kỹ nên đã làm phiền mọi người ạ.', '「せいで」 = tại, do (kết quả xấu). 「おかげで」 = nhờ (kết quả tốt). 迷惑をかける = làm phiền người khác.', '12445'],
          N2a: ['〜にもかかわらず', '昨日[きのう]|教[おし]えていただいた|にもかかわらず、|間違[まちが]えて|しまいました', 'からこそ、>教[おし]えてもらったから、間違[まちが]えたの？ 大家[おおや]さんのせい？>Chính vì được chỉ nên mới nhầm à? Lỗi của bác chủ nhà sao?|教[おし]えてさしあげた', 'Mặc dù hôm qua đã được chỉ cho, em vẫn lỡ nhầm mất ạ.', '「thể thường + にもかかわらず」 = mặc dù… nhưng vẫn… 「からこそ」 = chính vì…'],
          N2b: ['〜ばかりに', 'カレンダーを|よく|見[み]なかった|ばかりに、|ご迷惑[めいわく]を|おかけしました', 'ばかりか、>見[み]なかっただけじゃないの？ ほかにも、何[なに]かした？>Không chỉ là không xem thôi sao? Còn làm gì nữa à?|ばかりで、|いただきました', 'Chỉ vì không xem kỹ lịch mà em đã làm phiền mọi người ạ.', '「thể た / なかった + ばかりに」 = chỉ vì… mà dẫn đến kết quả xấu. 「ばかりか」 = không chỉ… mà còn…', '22355'],
          N1: ['〜とはいえ', '知[し]らなかった|こととは|いえ、|大変[たいへん]|失礼[しつれい]|いたしました', 'なさいました>だれが、失礼[しつれい]をなさったの？ すずめさん？>Ai thất lễ cơ? Chị Sẻ à?|いって、|くださいました', 'Dù là do không biết, em đã thật sự thất lễ ạ.', '「〜こととはいえ」 = dù nói là… nhưng (vẫn nhận lỗi). いたす là khiêm nhường (mình làm), なさる là tôn kính (người khác làm).'],
        },
        after: [
          ['suzume', 'あ……泣[な]かないで。最初[さいしょ]は、みんなまちがえるから。', 'A… đừng khóc. Lúc đầu ai cũng nhầm mà.'],
          ['me', 'ほんと……？', 'Thật ạ…?', 'sad'],
        ],
      },
      B: {
        with: 'kame', bg: 'street',
        before: [
          ['', '夕方[ゆうがた]、大家[おおや]さんが来[き]ました。', 'Buổi chiều, bác chủ nhà ghé qua.'],
          ['kame', '昨日[きのう]の夜[よる]、音楽[おんがく]の音[おと]が、少[すこ]し大[おお]きかったね。', 'Tối qua tiếng nhạc hơi to đấy nhỉ.'],
          ['me', 'あっ……', 'A…', 'flustered'],
        ],
        want: ['夜[よる]、うるさくしたことをあやまりたい。', 'Muốn xin lỗi vì đã gây ồn vào ban đêm.'],
        set: {
          N5: ['〜をまちがえました', 'すみません、|音[おと]の大[おお]きさを|まちがえました', '音[おと]の大[おお]きさが', 'Xin lỗi, cháu chỉnh nhầm độ to của âm thanh ạ.', ''],
          N4: ['〜てしまいました', 'すみません、|大[おお]きい音[おと]を|出[だ]して|しまいました', 'みました', 'Xin lỗi, cháu lỡ gây tiếng ồn lớn ạ.', ''],
          N3a: ['〜と思[おも]って', 'まだ|早[はや]い|時間[じかん]だと|思[おも]って、|音楽[おんがく]を|かけてしまいました', '思[おも]ったのに、|思[おも]うように、', 'Cháu tưởng vẫn còn sớm nên lỡ bật nhạc ạ.', '', '12355'],
          N3b: ['〜せいで', '音楽[おんがく]の|せいで、|眠[ねむ]れない|思[おも]いを|させて|しまいました', 'おかげで、|して', 'Tại tiếng nhạc mà cháu đã khiến bác không ngủ được ạ.', '「せいで」 = tại, do (kết quả xấu). 「思いをさせる」 = khiến người khác phải chịu cảm giác…; 「思いをする」 = chính mình chịu.'],
          N2a: ['〜にもかかわらず', '夜遅[よるおそ]い|時間[じかん]|にもかかわらず、|音楽[おんがく]を|流[なが]してしまいました', 'からこそ、|流[なが]れてしまいました', 'Mặc dù đã khuya, cháu vẫn lỡ mở nhạc ạ.', '「danh từ + にもかかわらず」 = mặc dù… 流す = mở (nhạc), đi với を; 流れる = (nhạc) vang lên, đi với が.', '1244'],
          N2b: ['〜ばかりに', '窓[まど]を|閉[し]め忘[わす]れた|ばかりに、|うるさい思[おも]いを|させて|しまいました', 'ばかりか、|ばかりで、|して', 'Chỉ vì quên đóng cửa sổ mà cháu đã làm bác khó chịu vì ồn ạ.', '', '12445'],
          N1: ['〜とはいえ', '気[き]づかなかった|こととは|いえ、|ご迷惑[めいわく]を|おかけ|いたしました', 'いって、|なさいました|くださいました', 'Dù là do không để ý, cháu đã làm phiền bác ạ.', ''],
        },
        after: [
          ['kame', '気[き]をつけてくれれば、だいじょうぶだよ。', 'Lần sau để ý là được rồi.'],
        ],
      },
    },
    {
      title: '道[みち]にまよった', bg: 'street',
      A: {
        with: 'inu',
        before: [
          ['', '次[つぎ]の日[ひ]。{name}は、買[か]い物[もの]に出[で]かけました。', 'Ngày hôm sau, {name} ra ngoài đi mua đồ.'],
          ['me', 'ここ、さっきも通[とお]った……', 'Chỗ này lúc nãy mình đi qua rồi mà…', 'sad'],
          ['inu', 'こんにちは。どうしましたか。', 'Xin chào. Có chuyện gì vậy?'],
        ],
        want: ['スーパーに着[つ]けなくて困[こま]っている。いぬさんに助[たす]けてほしい。', 'Không tìm được đường đến siêu thị, muốn nhờ anh Cún giúp.'],
        set: {
          N5: ['〜たいです', 'スーパーへ|行[い]きたい|です', '行[い]く>もう行[い]くの？ まだ、道[みち]がわからないよ！>Đi luôn à? Đã biết đường đâu!', 'Tôi muốn đi đến siêu thị.', '「thể ます bỏ ます + たいです」 = muốn… 行く → 行きたい.'],
          N4: ['〜を教[おし]えてください', 'スーパーまでの|行[い]き方[かた]を|教[おし]えて|ください', 'あげます>いぬさんに、教[おし]えてあげるの？ 道[みち]、知[し]ってたの？>Chỉ đường cho anh Cún à? Cậu biết đường sao?', 'Xin chỉ cho tôi cách đi đến siêu thị.', '「てください」 = xin hãy làm cho tôi. 「てあげます」 = tôi làm cho người khác. 行き方 = cách đi.'],
          N3a: ['〜たいんですが', 'スーパーに|行[い]きたいんですが、|どう|行[い]けば|いいでしょうか', '行[い]きたいのに、>だれかが、じゃましているの？ ひどい！>Có ai cản đường à? Quá đáng!|行[い]くのに', 'Tôi muốn đi siêu thị, nên đi như thế nào ạ?', '「〜たいんですが、」 nêu tình huống trước rồi mới hỏi, nghe mềm mại hơn. 「のに」 thể hiện sự bất mãn.'],
          N3b: ['〜ないうちに', '暗[くら]く|ならない|うちに、|スーパーに|着[つ]きたいんですが……', 'なる>暗[くら]くなるの、待[ま]つの？ こわいよ……>Đợi trời tối à? Sợ lắm…|あいだは、', 'Tôi muốn đến siêu thị trước khi trời tối…', '「thể ない + うちに」 = trước khi… (tranh thủ lúc chưa…).', '1244'],
          N2a: ['〜たところ', '地図[ちず]の|とおりに|歩[ある]いた|ところ、|道[みち]に|迷[まよ]ってしまいました', 'からには、>歩[ある]いたら、迷[まよ]わなきゃだめなの？>Đã đi thì phải lạc mới được à?|ものなら、', 'Tôi đi theo đúng bản đồ, thế mà lại bị lạc đường.', '「thể た + ところ」 = sau khi làm… thì (phát hiện, kết quả là)… 「からには」 = một khi đã… thì phải…', '12355'],
          N2b: ['〜ようがない', '地図[ちず]も|目印[めじるし]も|ないので、|探[さが]しようが|ないんです', 'あるんです>探[さが]し方[かた]が、あるんだ！ よかった……あれ？>Có cách tìm à! May quá… Ơ?|探[さが]すようが|探[さが]しそうが', 'Không có bản đồ lẫn mốc đường, nên tôi chẳng có cách nào tìm được.', '「thể ます bỏ ます + ようがない」 = không có cách nào để… (muốn mà không thể).', '2234'],
          N1: ['〜と思[おも]いきや', 'まっすぐ|行[い]けば|着[つ]くと|思[おも]いきや、|元[もと]の場所[ばしょ]に|戻[もど]ってしまいました', '戻[もど]してしまいました>何[なに]を、元[もと]の場所[ばしょ]に戻[もど]したの？>Trả cái gì về chỗ cũ cơ?|思[おも]うまま、|思[おも]いつつ、', 'Cứ tưởng đi thẳng là đến, ai ngờ lại quay về chỗ cũ.', '「〜と思いきや」 = cứ tưởng là… ai ngờ (kết quả trái dự đoán). 戻る = tự quay về; 戻す = trả vật gì về.', '12355'],
        },
        after: [
          ['inu', 'スーパーは、あの角[かど]を右[みぎ]です。いっしょに行[い]きましょう。', 'Siêu thị ở chỗ rẽ phải góc kia. Chúng ta cùng đi nhé.'],
        ],
      },
      B: {
        with: 'suzume',
        before: [
          ['', '買[か]い物[もの]が終[お]わりました。帰[かえ]りは、バスに乗[の]ります。', 'Mua đồ xong rồi. Lúc về thì đi xe buýt.'],
          ['me', 'バス停[てい]は……どっち？', 'Trạm xe buýt… ở hướng nào nhỉ?', 'puzzled'],
          ['suzume', 'あら、{name}じゃない。買[か]い物[もの]？', 'Ồ, {name} đấy à. Đi mua đồ hả?'],
        ],
        want: ['バス停[てい]が見[み]つからなくて困[こま]っている。すずめさんに助[たす]けてほしい。', 'Không tìm thấy trạm xe buýt, muốn nhờ chị Sẻ giúp.'],
        set: {
          N5: ['〜たいです', 'バスに|乗[の]りたい|です', '乗[の]る', 'Em muốn đi xe buýt.', 'Dùng 「に」 với 乗る: バスに乗る = lên xe buýt. 「thể ます bỏ ます + たいです」 = muốn…'],
          N4: ['〜を教[おし]えてください', 'バス停[てい]までの|道[みち]を|教[おし]えて|ください', 'あげます', 'Chị chỉ cho em đường đến trạm xe buýt với ạ.', '「てください」 = xin hãy làm cho tôi. 「てあげます」 = tôi làm cho người khác.'],
          N3a: ['〜たいんですが', 'バスに|乗[の]りたいんですが、|どこで|待[ま]てば|いいでしょうか', '乗[の]りたいのに、|待[ま]つのに', 'Em muốn đi xe buýt, nên đợi ở đâu ạ?', ''],
          N3b: ['〜ないうちに', '雨[あめ]が|降[ふ]らない|うちに、|バスに|乗[の]りたいんですが……', '降[ふ]る|あいだは、', 'Em muốn lên xe buýt trước khi trời mưa…', '', '1244'],
          N2a: ['〜たところ', '言[い]われた|とおりに|来[き]た|ところ、|バス停[てい]が|ありませんでした', 'からには、|ものなら、', 'Em đi đúng như người ta chỉ, nhưng lại không thấy trạm xe buýt đâu.', '', '12355'],
          N2b: ['〜ようがない', '時間[じかん]も|場所[ばしょ]も|知[し]らないので、|乗[の]りようが|ないんです', '乗[の]るようが|あるんです|乗[の]りそうが', 'Em không biết cả giờ lẫn chỗ, nên chẳng có cách nào lên xe được.', '', '2234'],
          N1: ['〜と思[おも]いきや', '駅[えき]の前[まえ]に|あると|思[おも]いきや、|どこにも|見当[みあ]たらないんです', '思[おも]うまま、|思[おも]いつつ、|見当[みあ]てないんです', 'Cứ tưởng ở trước ga, ai ngờ chẳng thấy đâu cả.', '「〜と思いきや」 = cứ tưởng là… ai ngờ. 見当たらない = không thấy đâu.', '1244'],
        },
        after: [
          ['suzume', 'バス停[てい]は、郵便局[ゆうびんきょく]の前[まえ]よ。次[つぎ]は3時[じ]10分[ぷん]ね。', 'Trạm xe buýt ở trước bưu điện. Chuyến tiếp theo là 3 giờ 10 phút đấy.'],
        ],
      },
    },
    {
      title: '夕方[ゆうがた]の池[いけ]', bg: 'park',
      A: {
        with: 'kero',
        before: [
          ['', '夕方[ゆうがた]。{name}は、公園[こうえん]の池[いけ]を見[み]ています。', 'Buổi chiều tà. {name} đang ngắm cái ao trong công viên.'],
          ['me', '池[いけ]……', 'Ao…', 'sad'],
          ['kero', 'やあ。見[み]ない顔[かお]だね。ぼくはケロ。どうしたの？', 'Chào! Mặt lạ nhỉ. Mình là Kero. Cậu sao thế?'],
        ],
        want: ['ふるさとの池[いけ]を思[おも]い出[だ]して、心細[こころぼそ]い。その気持[きも]ちを話[はな]したい。', 'Nhớ cái ao ở quê và thấy tủi thân. Muốn kể cảm giác đó.'],
        set: {
          N5: ['〜くて', '家[いえ]が|遠[とお]くて、|さびしいです', '遠[とお]いて、>何[なに]かを、置[お]いてきたの？ 忘[わす]れ物[もの]？>Để quên cái gì à?', 'Nhà mình ở xa nên mình buồn.', 'Nối tính từ đuôi い: bỏ い thêm くて. 遠い → 遠くて (xa nên…).'],
          N4: ['〜と、〜くなる', '池[いけ]を|見[み]ると、|さびしく|なるんだ', 'さびしい>名前[なまえ]が「さびしい」になるの？>Đổi tên thành “Buồn” à?', 'Hễ nhìn thấy ao là mình lại thấy buồn.', '「thể từ điển + と」 = hễ… thì… Tính từ đuôi い đi với なる: bỏ い thêm く (さびしい → さびしくなる).'],
          N3a: ['〜ば〜ほど', '池[いけ]を|見[み]れば|見[み]るほど、|帰[かえ]りたく|なるんだ', '見[み]たほど、>どのくらい見[み]たか、数[かぞ]えているの？>Đang đếm xem đã nhìn bao nhiêu lần à?|帰[かえ]りたい', 'Càng nhìn ao mình càng muốn về nhà.', '「thể ば + thể từ điển + ほど」 = càng… càng… Nhắc lại cùng một động từ: 見れば見るほど.'],
          N3b: ['〜たびに', 'この池[いけ]を|見[み]る|たびに、|ふるさとを|思[おも]い出[だ]すんだ', 'ために、>見[み]るために、思[おも]い出[だ]すの？ 順番[じゅんばん]が反対[はんたい]だよ。>Nhớ quê để được nhìn ao à? Ngược rồi.|見[み]て', 'Mỗi lần nhìn cái ao này, mình lại nhớ quê.', '「thể từ điển + たびに」 = mỗi lần… lại… 「ために」 = để (mục đích).', '1244'],
          N2a: ['〜て以来[いらい]', 'ふるさとを|離[はな]れて|以来[いらい]、|ずっと|さびしかったんだ', '以上[いじょう]、>離[はな]れたら、さびしくなきゃだめなの？>Đã rời quê thì bắt buộc phải buồn à?|離[はな]れる', 'Từ khi rời quê, mình cứ thấy buồn suốt.', '「thể て + 以来」 = từ khi… đến giờ. 「thể た + 以上」 = một khi đã… thì phải…', '1244'],
          N2b: ['〜ずにはいられない', '池[いけ]を|見[み]ると、|ふるさとを|思[おも]い出[だ]さずには|いられないんだ', '思[おも]い出[だ]すには>思[おも]い出[だ]すには、何[なに]かいるの？ 地図[ちず]？>Để nhớ ra thì cần gì à? Bản đồ?|思[おも]い出[だ]さないと|いないんだ', 'Cứ nhìn thấy ao là mình không thể không nhớ quê.', '「thể ない bỏ ない + ずにはいられない」 = không thể không…, không kìm được.', '1334'],
          N1: ['〜といったらない', 'ひとりで|池[いけ]を|見[み]ている|ときの|さびしさと|いったらないんだ', '見[み]られている>だれが見[み]ているの？ うしろ？>Ai đang nhìn cơ? Đằng sau à?|さびしくと|いってもいいんだ', 'Nỗi buồn khi một mình nhìn cái ao thì không gì tả nổi.', '「danh từ + といったらない」 = … không gì tả nổi, cực kỳ… Tính từ đổi thành danh từ: さびしい → さびしさ.', '22345'],
        },
        after: [
          ['kero', 'そっか……。ぼくも、遠[とお]くの川[かわ]から来[き]たんだよ。', 'Vậy à… Mình cũng đến từ một con sông ở xa đấy.'],
          ['me', 'えっ、ケロも？', 'Ơ, Kero cũng vậy à?', 'talk'],
        ],
      },
      B: {
        with: 'kero',
        before: [
          ['kero', '明日[あした]も、ここにいるよ。いっしょに遊[あそ]ぼう。', 'Ngày mai mình cũng ở đây. Cùng chơi nhé.'],
          ['me', '……うん！', '…Ừ!', 'shy'],
        ],
        want: ['ケロに会[あ]って、気持[きも]ちが明[あか]るくなった。それを伝[つた]えたい。', 'Gặp Kero xong thấy vui hơn. Muốn nói điều đó.'],
        set: {
          N5: ['〜くて', 'ケロは|やさしくて、|おもしろいです', 'やさしいて、', 'Kero hiền và thú vị.', 'Nối hai tính từ đuôi い: bỏ い thêm くて. やさしい → やさしくて.'],
          N4: ['〜と、〜くなる', 'ケロと|話[はな]すと、|楽[たの]しく|なるんだ', '楽[たの]しい', 'Hễ nói chuyện với Kero là mình thấy vui.', ''],
          N3a: ['〜ば〜ほど', 'ケロと|話[はな]せば|話[はな]すほど、|元気[げんき]に|なるんだ', '話[はな]したほど、|元気[げんき]く', 'Càng nói chuyện với Kero mình càng thấy khoẻ khoắn.', '「thể ば + thể từ điển + ほど」 = càng… càng… 元気 là tính từ đuôi な nên dùng に: 元気になる.'],
          N3b: ['〜たびに', 'ケロが|笑[わら]う|たびに、|さびしさが|小[ちい]さくなるんだ', 'ために、|笑[わら]って', 'Mỗi lần Kero cười, nỗi buồn của mình lại nhỏ đi.', '', '1244'],
          N2a: ['〜て以来[いらい]', 'この町[まち]に|来[き]て|以来[いらい]、|はじめて|笑[わら]えたんだ', '以上[いじょう]、|来[く]る', 'Từ khi đến thị trấn này, đây là lần đầu mình cười được.', '', '1244'],
          N2b: ['〜ずにはいられない', 'ケロの|顔[かお]を|見[み]ると、|笑[わら]わずには|いられないんだ', '笑[わら]うには|笑[わら]わないと|いないんだ', 'Cứ nhìn mặt Kero là mình không nhịn được cười.', ''],
          N1: ['〜といったらない', 'ケロに|会[あ]えた|ときの|うれしさと|いったらないんだ', '会[あ]われた|うれしくと|いってもいいんだ', 'Niềm vui khi gặp được Kero thì không gì tả nổi.', ''],
        },
        after: [
          ['kero', 'へへ。じゃあ、また明日[あした]ね！', 'Hì hì. Vậy hẹn mai gặp lại nhé!'],
          ['', '{name}に、はじめての友達[ともだち]ができました。', '{name} đã có người bạn đầu tiên.'],
        ],
      },
    },
  ],
});
