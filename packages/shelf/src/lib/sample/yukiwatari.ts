export const SAMPLE_BOOK_ID = "lukurauha-sample";

interface SampleVerseLine {
	readonly html: string;
	readonly tail?: boolean;
}

export type SampleBlock =
	| { readonly kind: "heading"; readonly html: string }
	| { readonly kind: "paragraph"; readonly html: string }
	| { readonly kind: "verse"; readonly stanzas: readonly (readonly SampleVerseLine[])[] };

export const PREVIEW_BLOCK_COUNT = 9;

export const YUKIWATARI = {
	id: SAMPLE_BOOK_ID,
	title: "雪渡り",
	author: "宮沢賢治",
	lang: "ja" as const,
	blocks: [
		{
			kind: "heading",
			html: "雪渡り　その一（<ruby>小狐<rp>（</rp><rt>こぎつね</rt><rp>）</rp></ruby>の<ruby>紺三郎<rp>（</rp><rt>こんざぶろう</rt><rp>）</rp></ruby>）",
		},
		{
			kind: "paragraph",
			html: "雪がすっかり<ruby>凍<rp>（</rp><rt>こお</rt><rp>）</rp></ruby>って大理石よりも<ruby>堅<rp>（</rp><rt>かた</rt><rp>）</rp></ruby>くなり、空も冷たい<ruby>滑<rp>（</rp><rt>なめ</rt><rp>）</rp></ruby>らかな青い石の板で出来ているらしいのです。",
		},
		{
			kind: "paragraph",
			html: "「<ruby>堅雪<rp>（</rp><rt>かたゆき</rt><rp>）</rp></ruby>かんこ、しみ雪しんこ。」",
		},
		{
			kind: "paragraph",
			html: "お日様がまっ白に燃えて<ruby>百合<rp>（</rp><rt>ゆり</rt><rp>）</rp></ruby>の<ruby>匂<rp>（</rp><rt>におい</rt><rp>）</rp></ruby>を<ruby>撒<rp>（</rp><rt>ま</rt><rp>）</rp></ruby>きちらし<ruby>又<rp>（</rp><rt>また</rt><rp>）</rp></ruby>雪をぎらぎら照らしました。",
		},
		{
			kind: "paragraph",
			html: "木なんかみんなザラメを<ruby>掛<rp>（</rp><rt>か</rt><rp>）</rp></ruby>けたように<ruby>霜<rp>（</rp><rt>しも</rt><rp>）</rp></ruby>でぴかぴかしています。",
		},
		{
			kind: "paragraph",
			html: "「堅雪かんこ、<ruby>凍<rp>（</rp><rt>し</rt><rp>）</rp></ruby>み雪しんこ。」",
		},
		{
			kind: "paragraph",
			html: "四郎とかん子とは小さな<ruby>雪沓<rp>（</rp><rt>ゆきぐつ</rt><rp>）</rp></ruby>をはいてキックキックキック、野原に出ました。",
		},
		{
			kind: "paragraph",
			html: "こんな<ruby>面白<rp>（</rp><rt>おもしろ</rt><rp>）</rp></ruby>い日が、またとあるでしょうか。いつもは歩けない<ruby>黍<rp>（</rp><rt>きび</rt><rp>）</rp></ruby>の畑の中でも、すすきで<ruby>一杯<rp>（</rp><rt>いっぱい</rt><rp>）</rp></ruby>だった野原の上でも、すきな方へどこ<ruby>迄<rp>（</rp><rt>まで</rt><rp>）</rp></ruby>でも行けるのです。平らなことはまるで一枚の板です。そしてそれが<ruby>沢山<rp>（</rp><rt>たくさん</rt><rp>）</rp></ruby>の小さな小さな鏡のようにキラキラキラキラ光るのです。",
		},
		{
			kind: "paragraph",
			html: "「堅雪かんこ、凍み雪しんこ。」",
		},
		{
			kind: "paragraph",
			html: "二人は森の近くまで来ました。大きな<ruby>柏<rp>（</rp><rt>かしわ</rt><rp>）</rp></ruby>の木は<ruby>枝<rp>（</rp><rt>えだ</rt><rp>）</rp></ruby>も<ruby>埋<rp>（</rp><rt>うず</rt><rp>）</rp></ruby>まるくらい立派な<ruby>透<rp>（</rp><rt>す</rt><rp>）</rp></ruby>きとおった<ruby>氷柱<rp>（</rp><rt>つらら</rt><rp>）</rp></ruby>を下げて重そうに<ruby>身体<rp>（</rp><rt>からだ</rt><rp>）</rp></ruby>を曲げて<ruby>居<rp>（</rp><rt>お</rt><rp>）</rp></ruby>りました。",
		},
		{
			kind: "paragraph",
			html: "「堅雪かんこ、凍み雪しんこ。狐の子ぁ、<ruby>嫁<rp>（</rp><rt>よめい</rt><rp>）</rp></ruby>ほしい、ほしい。」と二人は森へ向いて高く<ruby>叫<rp>（</rp><rt>さけ</rt><rp>）</rp></ruby>びました。",
		},
		{
			kind: "paragraph",
			html: "しばらくしいんとしましたので二人はも一度叫ぼうとして息をのみこんだとき森の中から",
		},
		{
			kind: "paragraph",
			html: "「凍み雪しんしん、堅雪かんかん。」と<ruby>云<rp>（</rp><rt>い</rt><rp>）</rp></ruby>いながら、キシリキシリ雪をふんで白い狐の子が出て来ました。",
		},
		{
			kind: "paragraph",
			html: "四郎は少しぎょっとしてかん子をうしろにかばって、しっかり足をふんばって叫びました。",
		},
		{
			kind: "paragraph",
			html: "「狐こんこん白狐、お嫁ほしけりゃ、とってやろよ。」",
		},
		{
			kind: "paragraph",
			html: "すると狐がまだまるで小さいくせに銀の針のようなおひげをピンと一つひねって云いました。",
		},
		{
			kind: "paragraph",
			html: "「四郎はしんこ、かん子はかんこ、おらはお嫁はいらないよ。」",
		},
		{
			kind: "paragraph",
			html: "四郎が笑って云いました。",
		},
		{
			kind: "paragraph",
			html: "「狐こんこん、狐の子、お嫁がいらなきゃ<ruby>餅<rp>（</rp><rt>もち</rt><rp>）</rp></ruby>やろか。」",
		},
		{
			kind: "paragraph",
			html: "すると狐の子も頭を二つ三つ<ruby>振<rp>（</rp><rt>ふ</rt><rp>）</rp></ruby>って面白そうに云いました。",
		},
		{
			kind: "paragraph",
			html: "「四郎はしんこ、かん子はかんこ、黍の団子をおれやろか。」",
		},
		{
			kind: "paragraph",
			html: "かん子もあんまり面白いので四郎のうしろにかくれたままそっと歌いました。",
		},
		{
			kind: "paragraph",
			html: "「狐こんこん狐の子、狐の団子は<ruby>兎<rp>（</rp><rt>うさ</rt><rp>）</rp></ruby>のくそ。」",
		},
		{
			kind: "paragraph",
			html: "すると小狐紺三郎が笑って云いました。",
		},
		{
			kind: "paragraph",
			html: "「いいえ、決してそんなことはありません。あなた方のような立派なお方が<ruby>兎<rp>（</rp><rt>うさぎ</rt><rp>）</rp></ruby>の茶色の団子なんか<ruby>召<rp>（</rp><rt>め</rt><rp>）</rp></ruby>しあがるもんですか。私らは全体いままで人をだますなんてあんまりむじつの罪をきせられていたのです。」",
		},
		{
			kind: "paragraph",
			html: "四郎がおどろいて<ruby>尋<rp>（</rp><rt>たず</rt><rp>）</rp></ruby>ねました。",
		},
		{
			kind: "paragraph",
			html: "「そいじゃきつねが人をだますなんて<ruby>偽<rp>（</rp><rt>うそ</rt><rp>）</rp></ruby>かしら。」",
		},
		{
			kind: "paragraph",
			html: "紺三郎が熱心に云いました。",
		},
		{
			kind: "paragraph",
			html: "「偽ですとも。けだし最もひどい偽です。だまされたという人は<ruby>大抵<rp>（</rp><rt>たいてい</rt><rp>）</rp></ruby>お酒に<ruby>酔<rp>（</rp><rt>よ</rt><rp>）</rp></ruby>ったり、<ruby>臆病<rp>（</rp><rt>おくびょう</rt><rp>）</rp></ruby>でくるくるしたりした人です。面白いですよ。<ruby>甚兵衛<rp>（</rp><rt>じんべえ</rt><rp>）</rp></ruby>さんがこの前、月夜の晩私たちのお<ruby>家<rp>（</rp><rt>うち</rt><rp>）</rp></ruby>の前に<ruby>坐<rp>（</rp><rt>すわ</rt><rp>）</rp></ruby>って一晩じょうるりをやりましたよ。私らはみんな出て見たのです。」",
		},
		{
			kind: "paragraph",
			html: "四郎が叫びました。",
		},
		{
			kind: "paragraph",
			html: "「甚兵衛さんならじょうるりじゃないや。きっと<ruby>浪花<rp>（</rp><rt>なにわ</rt><rp>）</rp></ruby>ぶしだぜ。」",
		},
		{
			kind: "paragraph",
			html: "子狐紺三郎はなるほどという顔をして、",
		},
		{
			kind: "paragraph",
			html: "「ええ、そうかもしれません。とにかくお団子をおあがりなさい。私のさしあげるのは、ちゃんと私が畑を作って<ruby>播<rp>（</rp><rt>ま</rt><rp>）</rp></ruby>いて草をとって<ruby>刈<rp>（</rp><rt>か</rt><rp>）</rp></ruby>って<ruby>叩<rp>（</rp><rt>たた</rt><rp>）</rp></ruby>いて粉にして練ってむしてお砂糖をかけたのです。いかがですか。一<ruby>皿<rp>（</rp><rt>さら</rt><rp>）</rp></ruby>さしあげましょう。」",
		},
		{
			kind: "paragraph",
			html: "と云いました。",
		},
		{
			kind: "paragraph",
			html: "と四郎が笑って、",
		},
		{
			kind: "paragraph",
			html: "「紺三郎さん、僕らは丁度いまね、お餅をたべて来たんだからおなかが減らないんだよ。この次におよばれしようか。」",
		},
		{
			kind: "paragraph",
			html: "子狐の紺三郎が<ruby>嬉<rp>（</rp><rt>うれ</rt><rp>）</rp></ruby>しがってみじかい<ruby>腕<rp>（</rp><rt>うで</rt><rp>）</rp></ruby>をばたばたして云いました。",
		},
		{
			kind: "paragraph",
			html: "「そうですか。そんなら今度<ruby>幻燈会<rp>（</rp><rt>げんとうかい</rt><rp>）</rp></ruby>のときさしあげましょう。幻燈会にはきっといらっしゃい。この次の雪の凍った月夜の晩です。八時からはじめますから、入場券をあげて置きましょう。何枚あげましょうか。」",
		},
		{
			kind: "paragraph",
			html: "「そんなら五枚お<ruby>呉<rp>（</rp><rt>く</rt><rp>）</rp></ruby>れ。」と四郎が云いました。",
		},
		{
			kind: "paragraph",
			html: "「五枚ですか。あなた方が二枚にあとの三枚はどなたですか。」と紺三郎が云いました。",
		},
		{
			kind: "paragraph",
			html: "「兄さんたちだ。」と四郎が答えますと、",
		},
		{
			kind: "paragraph",
			html: "「兄さんたちは十一歳以下ですか。」と紺三郎が又尋ねました。",
		},
		{
			kind: "paragraph",
			html: "「いや<ruby>小兄<rp>（</rp><rt>ちいにい</rt><rp>）</rp></ruby>さんは四年生だからね、八つの四つで十二歳。」と四郎が云いました。",
		},
		{
			kind: "paragraph",
			html: "すると紺三郎は<ruby>尤<rp>（</rp><rt>もっと</rt><rp>）</rp></ruby>もらしく又おひげを一つひねって云いました。",
		},
		{
			kind: "paragraph",
			html: "「それでは残念ですが兄さんたちはお断わりです。あなた方だけいらっしゃい。特別席をとって置きますから、面白いんですよ。幻燈は第一が『お酒をのむべからず。』これはあなたの村の<ruby>太右衛門<rp>（</rp><rt>たえもん</rt><rp>）</rp></ruby>さんと、清作さんがお酒をのんでとうとう目がくらんで野原にあるへんてこなおまんじゅうや、おそばを<ruby>喰<rp>（</rp><rt>た</rt><rp>）</rp></ruby>べようとした所です。私も写真の中にうつっています。第二が『わなに注意せよ。』これは私共のこん<ruby>兵衛<rp>（</rp><rt>べえ</rt><rp>）</rp></ruby>が野原でわなにかかったのを<ruby>画<rp>（</rp><rt>か</rt><rp>）</rp></ruby>いたのです。絵です。写真ではありません。第三が『火を軽べつすべからず。』これは私共のこん助があなたのお<ruby>家<rp>（</rp><rt>うち</rt><rp>）</rp></ruby>へ行って<ruby>尻尾<rp>（</rp><rt>しっぽ</rt><rp>）</rp></ruby>を焼いた景色です。ぜひおいで下さい。」",
		},
		{
			kind: "paragraph",
			html: "二人は<ruby>悦<rp>（</rp><rt>よろこ</rt><rp>）</rp></ruby>んでうなずきました。",
		},
		{
			kind: "paragraph",
			html: "<ruby>狐<rp>（</rp><rt>きつね</rt><rp>）</rp></ruby>は<ruby>可笑<rp>（</rp><rt>おか</rt><rp>）</rp></ruby>しそうに口を曲げて、キックキックトントンキックキックトントンと足ぶみをはじめてしっぽと頭を振ってしばらく考えていましたがやっと思いついたらしく、両手を振って調子をとりながら歌いはじめました。",
		},
		{
			kind: "verse",
			stanzas: [
				[
					{
						html: "「<ruby>凍<rp>（</rp><rt>し</rt><rp>）</rp></ruby>み雪しんこ、堅雪かんこ、",
					},
					{
						html: "　　野原のまんじゅうはポッポッポ。",
					},
					{
						html: "　酔ってひょろひょろ太右衛門が、",
					},
					{
						html: "　　去年、三十八、たべた。",
					},
					{
						html: "　凍み雪しんこ、堅雪かんこ、",
					},
					{
						html: "　　野原のおそばはホッホッホ。",
					},
					{
						html: "　酔ってひょろひょろ清作が、",
					},
					{
						html: "　　去年十三ばいたべた。」",
					},
				],
			],
		},
		{
			kind: "paragraph",
			html: "四郎もかん子もすっかり<ruby>釣<rp>（</rp><rt>つ</rt><rp>）</rp></ruby>り<ruby>込<rp>（</rp><rt>こ</rt><rp>）</rp></ruby>まれてもう狐と<ruby>一緒<rp>（</rp><rt>いっしょ</rt><rp>）</rp></ruby>に<ruby>踊<rp>（</rp><rt>おど</rt><rp>）</rp></ruby>っています。",
		},
		{
			kind: "paragraph",
			html: "キック、キック、トントン。キック、キック、トントン。キック、キック、キック、キック、トントントン。",
		},
		{
			kind: "paragraph",
			html: "四郎が歌いました。",
		},
		{
			kind: "paragraph",
			html: "「狐こんこん狐の子、去年狐のこん兵衛が、ひだりの足をわなに入れ、こんこんばたばたこんこんこん。」",
		},
		{
			kind: "paragraph",
			html: "かん子が歌いました。",
		},
		{
			kind: "paragraph",
			html: "「狐こんこん狐の子、去年狐のこん助が、焼いた魚を取ろとしておしりに火がつききゃんきゃんきゃん。」",
		},
		{
			kind: "paragraph",
			html: "キック、キック、トントン。キック、キック、トントン。キック、キック、キック、キックトントントン。",
		},
		{
			kind: "paragraph",
			html: "そして三人は踊りながらだんだん林の中にはいって行きました。赤い<ruby>封蝋<rp>（</rp><rt>ふうろう</rt><rp>）</rp></ruby>細工のほおの木の芽が、風に<ruby>吹<rp>（</rp><rt>ふ</rt><rp>）</rp></ruby>かれてピッカリピッカリと光り、林の中の雪には<ruby>藍色<rp>（</rp><rt>あいいろ</rt><rp>）</rp></ruby>の木の<ruby>影<rp>（</rp><rt>かげ</rt><rp>）</rp></ruby>がいちめん<ruby>網<rp>（</rp><rt>あみ</rt><rp>）</rp></ruby>になって落ちて日光のあたる所には銀の<ruby>百合<rp>（</rp><rt>ゆり</rt><rp>）</rp></ruby>が咲いたように見えました。",
		},
		{
			kind: "paragraph",
			html: "すると子狐紺三郎が云いました。",
		},
		{
			kind: "paragraph",
			html: "「<ruby>鹿<rp>（</rp><rt>しか</rt><rp>）</rp></ruby>の子もよびましょうか。鹿の子はそりゃ<ruby>笛<rp>（</rp><rt>ふえ</rt><rp>）</rp></ruby>がうまいんですよ。」",
		},
		{
			kind: "paragraph",
			html: "四郎とかん子とは手を叩いてよろこびました。そこで三人は一緒に叫びました。",
		},
		{
			kind: "paragraph",
			html: "「堅雪かんこ、凍み雪しんこ、<ruby>鹿<rp>（</rp><rt>しか</rt><rp>）</rp></ruby>の子ぁ嫁ぃほしいほしい。」",
		},
		{
			kind: "paragraph",
			html: "すると向うで、",
		},
		{
			kind: "paragraph",
			html: "「北風ぴいぴい風三郎、西風どうどう又三郎」と細いいい声がしました。",
		},
		{
			kind: "paragraph",
			html: "狐の子の紺三郎がいかにもばかにしたように、口を<ruby>尖<rp>（</rp><rt>とが</rt><rp>）</rp></ruby>らして云いました。",
		},
		{
			kind: "paragraph",
			html: "「あれは鹿の子です。あいつは臆病ですからとてもこっちへ来そうにありません。けれどもう<ruby>一遍<rp>（</rp><rt>いっぺん</rt><rp>）</rp></ruby>叫んでみましょうか。」",
		},
		{
			kind: "paragraph",
			html: "そこで三人は又叫びました。",
		},
		{
			kind: "paragraph",
			html: "「堅雪かんこ、凍み雪しんこ、しかの子ぁ<ruby>嫁<rp>（</rp><rt>よめい</rt><rp>）</rp></ruby>ほしい、ほしい。」",
		},
		{
			kind: "paragraph",
			html: "すると今度はずうっと遠くで風の音か笛の声か、又は鹿の子の歌かこんなように聞えました。",
		},
		{
			kind: "verse",
			stanzas: [
				[
					{
						html: "「北風ぴいぴい、かんこかんこ",
					},
					{
						html: "　　西風どうどう、どっこどっこ。」",
					},
				],
			],
		},
		{
			kind: "paragraph",
			html: "<ruby>狐<rp>（</rp><rt>きつね</rt><rp>）</rp></ruby>が又ひげをひねって云いました。",
		},
		{
			kind: "paragraph",
			html: "「雪が<ruby>柔<rp>（</rp><rt>やわ</rt><rp>）</rp></ruby>らかになるといけませんからもうお帰りなさい。今度月夜に雪が凍ったらきっとおいで下さい。さっきの幻燈をやりますから。」",
		},
		{
			kind: "paragraph",
			html: "そこで四郎とかん子とは",
		},
		{
			kind: "paragraph",
			html: "「堅雪かんこ、凍み雪しんこ。」と歌いながら銀の雪を渡っておうちへ帰りました。",
		},
		{
			kind: "paragraph",
			html: "「堅雪かんこ、凍み雪しんこ。」",
		},
		{
			kind: "heading",
			html: "<ruby>雪渡<rp>（</rp><rt>ゆきわた</rt><rp>）</rp></ruby>り　その二（狐小学校の幻燈会）",
		},
		{
			kind: "paragraph",
			html: "青白い大きな十五夜のお月様がしずかに<ruby>氷<rp>（</rp><rt>ひ</rt><rp>）</rp></ruby>の<ruby>上山<rp>（</rp><rt>かみやま</rt><rp>）</rp></ruby>から登りました。",
		},
		{
			kind: "paragraph",
			html: "雪はチカチカ青く光り、そして今日も<ruby>寒水石<rp>（</rp><rt>かんすいせき</rt><rp>）</rp></ruby>のように<ruby>堅<rp>（</rp><rt>かた</rt><rp>）</rp></ruby>く<ruby>凍<rp>（</rp><rt>こお</rt><rp>）</rp></ruby>りました。",
		},
		{
			kind: "paragraph",
			html: "四郎は狐の紺三郎との<ruby>約束<rp>（</rp><rt>やくそく</rt><rp>）</rp></ruby>を思い出して妹のかん子にそっと云いました。",
		},
		{
			kind: "paragraph",
			html: "「今夜狐の幻燈会なんだね。行こうか。」",
		},
		{
			kind: "paragraph",
			html: "するとかん子は、",
		},
		{
			kind: "paragraph",
			html: "「行きましょう。行きましょう。狐こんこん狐の子、こんこん狐の紺三郎。」とはねあがって高く<ruby>叫<rp>（</rp><rt>さけ</rt><rp>）</rp></ruby>んでしまいました。",
		},
		{
			kind: "paragraph",
			html: "すると二番目の兄さんの二郎が",
		},
		{
			kind: "paragraph",
			html: "「お前たちは狐のとこへ遊びに行くのかい。<ruby>僕<rp>（</rp><rt>ぼく</rt><rp>）</rp></ruby>も行きたいな。」と云いました。",
		},
		{
			kind: "paragraph",
			html: "四郎は困ってしまって<ruby>肩<rp>（</rp><rt>かた</rt><rp>）</rp></ruby>をすくめて<ruby>云<rp>（</rp><rt>い</rt><rp>）</rp></ruby>いました。",
		},
		{
			kind: "paragraph",
			html: "「<ruby>大兄<rp>（</rp><rt>おおにい</rt><rp>）</rp></ruby>さん。だって、狐の幻燈会は十一歳までですよ、入場券に書いてあるんだもの。」",
		},
		{
			kind: "paragraph",
			html: "二郎が云いました。",
		},
		{
			kind: "paragraph",
			html: "「どれ、ちょっとお見せ、ははあ、学校生徒の父兄にあらずして十二歳以上の<ruby>来賓<rp>（</rp><rt>らいひん</rt><rp>）</rp></ruby>は入場をお断わり申し<ruby>候<rp>（</rp><rt>そろ</rt><rp>）</rp></ruby>、狐なんて仲々うまくやってるね。僕はいけないんだね。仕方ないや。お前たち行くんならお<ruby>餅<rp>（</rp><rt>もち</rt><rp>）</rp></ruby>を持って行っておやりよ。そら、この鏡餅がいいだろう。」",
		},
		{
			kind: "paragraph",
			html: "四郎とかん子はそこで小さな<ruby>雪沓<rp>（</rp><rt>ゆきぐつ</rt><rp>）</rp></ruby>をはいてお餅をかついで外に出ました。",
		},
		{
			kind: "paragraph",
			html: "兄弟の一郎二郎三郎は戸口に<ruby>並<rp>（</rp><rt>なら</rt><rp>）</rp></ruby>んで立って、",
		},
		{
			kind: "paragraph",
			html: "「行っておいで。大人の狐にあったら急いで目をつぶるんだよ。そら僕ら<ruby>囃<rp>（</rp><rt>はや</rt><rp>）</rp></ruby>してやろうか。堅雪かんこ、<ruby>凍<rp>（</rp><rt>し</rt><rp>）</rp></ruby>み雪しんこ、狐の子ぁ<ruby>嫁<rp>（</rp><rt>よめ</rt><rp>）</rp></ruby>ぃほしいほしい。」と叫びました。",
		},
		{
			kind: "paragraph",
			html: "お月様は空に高く登り森は青白いけむりに包まれています。二人はもうその森の入口に来ました。",
		},
		{
			kind: "paragraph",
			html: "すると胸にどんぐりのきしょうをつけた白い小さな狐の子が立って居て云いました。",
		},
		{
			kind: "paragraph",
			html: "「今晩は。お早うございます。入場券はお持ちですか。」",
		},
		{
			kind: "paragraph",
			html: "「持っています。」二人はそれを出しました。",
		},
		{
			kind: "paragraph",
			html: "「さあ、どうぞあちらへ。」狐の子が<ruby>尤<rp>（</rp><rt>もっと</rt><rp>）</rp></ruby>もらしくからだを曲げて<ruby>眼<rp>（</rp><rt>め</rt><rp>）</rp></ruby>をパチパチしながら林の<ruby>奥<rp>（</rp><rt>おく</rt><rp>）</rp></ruby>を手で教えました。",
		},
		{
			kind: "paragraph",
			html: "林の中には月の光が青い棒を何本も<ruby>斜<rp>（</rp><rt>なな</rt><rp>）</rp></ruby>めに投げ<ruby>込<rp>（</rp><rt>こ</rt><rp>）</rp></ruby>んだように<ruby>射<rp>（</rp><rt>さ</rt><rp>）</rp></ruby>して居りました。その中のあき地に二人は来ました。",
		},
		{
			kind: "paragraph",
			html: "見るともう狐の学校生徒が<ruby>沢山<rp>（</rp><rt>たくさん</rt><rp>）</rp></ruby>集って<ruby>栗<rp>（</rp><rt>くり</rt><rp>）</rp></ruby>の皮をぶっつけ合ったりすもうをとったり<ruby>殊<rp>（</rp><rt>こと</rt><rp>）</rp></ruby>におかしいのは小さな小さな<ruby>鼠<rp>（</rp><rt>ねずみ</rt><rp>）</rp></ruby>位の狐の子が大きな子供の狐の肩車に乗ってお星様を取ろうとしているのです。",
		},
		{
			kind: "paragraph",
			html: "みんなの前の木の<ruby>枝<rp>（</rp><rt>えだ</rt><rp>）</rp></ruby>に白い一枚の<ruby>敷布<rp>（</rp><rt>しきふ</rt><rp>）</rp></ruby>がさがっていました。",
		},
		{
			kind: "paragraph",
			html: "不意にうしろで",
		},
		{
			kind: "paragraph",
			html: "「今晩は、よくおいででした。先日は失礼いたしました。」という声がしますので四郎とかん子とはびっくりして<ruby>振<rp>（</rp><rt>ふ</rt><rp>）</rp></ruby>り向いて見ると紺三郎です。",
		},
		{
			kind: "paragraph",
			html: "紺三郎なんかまるで立派な<ruby>燕尾服<rp>（</rp><rt>えんびふく</rt><rp>）</rp></ruby>を着て<ruby>水仙<rp>（</rp><rt>すいせん</rt><rp>）</rp></ruby>の花を胸につけてまっ白なはんけちでしきりにその<ruby>尖<rp>（</rp><rt>とが</rt><rp>）</rp></ruby>ったお口を<ruby>拭<rp>（</rp><rt>ふ</rt><rp>）</rp></ruby>いているのです。",
		},
		{
			kind: "paragraph",
			html: "四郎は<ruby>一寸<rp>（</rp><rt>ちょっと</rt><rp>）</rp></ruby>お<ruby>辞儀<rp>（</rp><rt>じぎ</rt><rp>）</rp></ruby>をして云いました。",
		},
		{
			kind: "paragraph",
			html: "「この間は失敬。それから今晩はありがとう。このお餅をみなさんであがって下さい。」",
		},
		{
			kind: "paragraph",
			html: "狐の学校生徒はみんなこっちを見ています。",
		},
		{
			kind: "paragraph",
			html: "紺三郎は胸を<ruby>一杯<rp>（</rp><rt>いっぱい</rt><rp>）</rp></ruby>に張ってすまして餅を受けとりました。",
		},
		{
			kind: "paragraph",
			html: "「これはどうもおみやげを<ruby>戴<rp>（</rp><rt>いただ</rt><rp>）</rp></ruby>いて済みません。どうかごゆるりとなすって下さい。もうすぐ幻燈もはじまります。私は一寸失礼いたします。」",
		},
		{
			kind: "paragraph",
			html: "紺三郎はお餅を持って向うへ行きました。",
		},
		{
			kind: "paragraph",
			html: "狐の学校生徒は声をそろえて叫びました。",
		},
		{
			kind: "paragraph",
			html: "「堅雪かんこ、<ruby>凍<rp>（</rp><rt>し</rt><rp>）</rp></ruby>み雪しんこ、<ruby>硬<rp>（</rp><rt>かた</rt><rp>）</rp></ruby>いお餅はかったらこ、白いお餅はべったらこ。」",
		},
		{
			kind: "paragraph",
			html: "幕の横に、",
		},
		{
			kind: "paragraph",
			html: "「<ruby>寄贈<rp>（</rp><rt>きぞう</rt><rp>）</rp></ruby>、お餅沢山、人の四郎氏、人のかん子氏」と大きな<ruby>札<rp>（</rp><rt>ふだ</rt><rp>）</rp></ruby>が出ました。狐の生徒は<ruby>悦<rp>（</rp><rt>よろこ</rt><rp>）</rp></ruby>んで手をパチパチ<ruby>叩<rp>（</rp><rt>たた</rt><rp>）</rp></ruby>きました。",
		},
		{
			kind: "paragraph",
			html: "その時ピーと<ruby>笛<rp>（</rp><rt>ふえ</rt><rp>）</rp></ruby>が鳴りました。",
		},
		{
			kind: "paragraph",
			html: "紺三郎がエヘンエヘンとせきばらいをしながら幕の横から出て来て<ruby>丁寧<rp>（</rp><rt>ていねい</rt><rp>）</rp></ruby>にお辞儀をしました。みんなはしんとなりました。",
		},
		{
			kind: "paragraph",
			html: "「今夜は美しい天気です。お月様はまるで<ruby>真珠<rp>（</rp><rt>しんじゅ</rt><rp>）</rp></ruby>のお<ruby>皿<rp>（</rp><rt>さら</rt><rp>）</rp></ruby>です。お星さまは野原の<ruby>露<rp>（</rp><rt>つゆ</rt><rp>）</rp></ruby>がキラキラ固まったようです。さて<ruby>只今<rp>（</rp><rt>ただいま</rt><rp>）</rp></ruby>から幻燈会をやります。みなさんは<ruby>瞬<rp>（</rp><rt>またたき</rt><rp>）</rp></ruby>やくしゃみをしないで目をまんまろに開いて見ていて下さい。",
		},
		{
			kind: "paragraph",
			html: "それから今夜は大切な二人のお客さまがありますからどなたも静かにしないといけません。決してそっちの方へ栗の皮を投げたりしてはなりません。開会の辞です。」",
		},
		{
			kind: "paragraph",
			html: "みんな悦んでパチパチ手を叩きました。そして四郎がかん子にそっと云いました。",
		},
		{
			kind: "paragraph",
			html: "「紺三郎さんはうまいんだね。」",
		},
		{
			kind: "paragraph",
			html: "笛がピーと鳴りました。",
		},
		{
			kind: "paragraph",
			html: "『お酒をのむべからず』大きな字が幕にうつりました。そしてそれが消えて写真がうつりました。一人のお酒に<ruby>酔<rp>（</rp><rt>よ</rt><rp>）</rp></ruby>った人間のおじいさんが何かおかしな円いものをつかんでいる景色です。",
		},
		{
			kind: "paragraph",
			html: "みんなは足ぶみをして歌いました。",
		},
		{
			kind: "verse",
			stanzas: [
				[
					{
						html: "キックキックトントンキックキックトントン",
					},
					{
						html: "　凍み雪しんこ、堅雪かんこ、",
					},
					{
						html: "　　野原のまんじゅうはぽっぽっぽ",
					},
					{
						html: "　酔ってひょろひょろ<ruby>太右衛門<rp>（</rp><rt>たえもん</rt><rp>）</rp></ruby>が",
					},
					{
						html: "　　去年、三十八たべた。",
					},
					{
						html: "キックキックキックキックトントントン",
					},
				],
			],
		},
		{
			kind: "paragraph",
			html: "写真が消えました。四郎はそっとかん子に云いました。",
		},
		{
			kind: "paragraph",
			html: "「あの歌は紺三郎さんのだよ。」",
		},
		{
			kind: "paragraph",
			html: "別に写真がうつりました。一人のお酒に酔った若い者がほおの木の葉でこしらえたお<ruby>椀<rp>（</rp><rt>わん</rt><rp>）</rp></ruby>のようなものに顔をつっ<ruby>込<rp>（</rp><rt>こ</rt><rp>）</rp></ruby>んで何か<ruby>喰<rp>（</rp><rt>た</rt><rp>）</rp></ruby>べています。紺三郎が白い<ruby>袴<rp>（</rp><rt>はかま</rt><rp>）</rp></ruby>をはいて向うで見ているけしきです。",
		},
		{
			kind: "paragraph",
			html: "みんなは<ruby>足踏<rp>（</rp><rt>あしぶ</rt><rp>）</rp></ruby>みをして歌いました。",
		},
		{
			kind: "verse",
			stanzas: [
				[
					{
						html: "キックキックトントン、キックキック、トントン、",
					},
					{
						html: "　凍み雪しんこ、堅雪かんこ、",
					},
					{
						html: "　　野原のおそばはぽっぽっぽ、",
					},
					{
						html: "　酔ってひょろひょろ清作が",
					},
					{
						html: "　　去年十三ばい喰べた。",
					},
					{
						html: "キック、キック、キック、キック、トン、トン、トン。",
					},
				],
			],
		},
		{
			kind: "paragraph",
			html: "写真が消えて<ruby>一寸<rp>（</rp><rt>ちょっと</rt><rp>）</rp></ruby>やすみになりました。",
		},
		{
			kind: "paragraph",
			html: "<ruby>可愛<rp>（</rp><rt>かあい</rt><rp>）</rp></ruby>らしい狐の女の子が<ruby>黍団子<rp>（</rp><rt>きびだんご</rt><rp>）</rp></ruby>をのせたお皿を二つ持って来ました。",
		},
		{
			kind: "paragraph",
			html: "四郎はすっかり弱ってしまいました。なぜってたった今太右衛門と清作との悪いものを知らないで喰べたのを見ているのですから。",
		},
		{
			kind: "paragraph",
			html: "それに狐の学校生徒がみんなこっちを向いて「食うだろうか。ね。食うだろうか。」なんてひそひそ話し合っているのです。かん子ははずかしくてお皿を手に持ったまままっ赤になってしまいました。すると四郎が決心して云いました。",
		},
		{
			kind: "paragraph",
			html: "「ね、喰べよう。お喰べよ。<ruby>僕<rp>（</rp><rt>ぼく</rt><rp>）</rp></ruby>は紺三郎さんが僕らを<ruby>欺<rp>（</rp><rt>だま</rt><rp>）</rp></ruby>すなんて思わないよ。」そして二人は黍団子をみんな喰べました。そのおいしいことは<ruby>頬<rp>（</rp><rt>ほ</rt><rp>）</rp></ruby>っぺたも落ちそうです。狐の学校生徒はもうあんまり悦んでみんな踊りあがってしまいました。",
		},
		{
			kind: "verse",
			stanzas: [
				[
					{
						html: "キックキックトントン、キックキックトントン。",
					},
					{
						html: "「ひるはカンカン日のひかり",
					},
					{
						html: "　よるはツンツン月あかり、",
					},
					{
						html: "　たとえからだを、さかれても",
					},
					{
						html: "　狐の生徒はうそ云うな。」",
					},
				],
				[
					{
						html: "キック、キックトントン、キックキックトントン。",
					},
					{
						html: "「ひるはカンカン日のひかり",
					},
					{
						html: "　よるはツンツン月あかり",
					},
					{
						html: "　たとえこごえて<ruby>倒<rp>（</rp><rt>たお</rt><rp>）</rp></ruby>れても",
					},
					{
						html: "　狐の生徒はぬすまない。」",
					},
				],
				[
					{
						html: "キックキックトントン、キックキックトントン。",
					},
					{
						html: "「ひるはカンカン日のひかり",
					},
					{
						html: "　よるはツンツン月あかり",
					},
					{
						html: "　たとえからだがちぎれても",
					},
					{
						html: "　狐の生徒はそねまない。」",
					},
				],
				[
					{
						html: "キックキックトントン、キックキックトントン。",
					},
				],
			],
		},
		{
			kind: "paragraph",
			html: "四郎もかん子もあんまり<ruby>嬉<rp>（</rp><rt>うれ</rt><rp>）</rp></ruby>しくて<ruby>涙<rp>（</rp><rt>なみだ</rt><rp>）</rp></ruby>がこぼれました。",
		},
		{
			kind: "paragraph",
			html: "笛がピーとなりました。",
		},
		{
			kind: "paragraph",
			html: "『わなを軽べつすべからず』と大きな字がうつりそれが消えて絵がうつりました。狐のこん<ruby>兵衛<rp>（</rp><rt>べえ</rt><rp>）</rp></ruby>がわなに左足をとられた景色です。",
		},
		{
			kind: "verse",
			stanzas: [
				[
					{
						html: "「狐こんこん狐の子、去年狐のこん兵衛が",
					},
					{
						html: "左の足をわなに入れ、こんこんばたばた",
					},
					{
						html: "こんこんこん。」",
						tail: true,
					},
				],
			],
		},
		{
			kind: "paragraph",
			html: "とみんなが歌いました。",
		},
		{
			kind: "paragraph",
			html: "四郎がそっとかん子に云いました。",
		},
		{
			kind: "paragraph",
			html: "「僕の作った歌だねい。」",
		},
		{
			kind: "paragraph",
			html: "絵が消えて『火を軽べつすべからず』という字があらわれました。それも消えて絵がうつりました。狐のこん助が焼いたお魚を取ろうとしてしっぽに火がついた所です。",
		},
		{
			kind: "paragraph",
			html: "狐の生徒がみな叫びました。",
		},
		{
			kind: "verse",
			stanzas: [
				[
					{
						html: "「狐こんこん狐の子。去年狐のこん助が",
					},
					{
						html: "　焼いた魚を取ろとしておしりに火がつき",
					},
					{
						html: "きゃんきゃんきゃん。」",
						tail: true,
					},
				],
			],
		},
		{
			kind: "paragraph",
			html: "笛がピーと鳴り幕は明るくなって紺三郎が又出て来て云いました。",
		},
		{
			kind: "paragraph",
			html: "「みなさん。今晩の幻燈はこれでおしまいです。今夜みなさんは深く心に<ruby>留<rp>（</rp><rt>と</rt><rp>）</rp></ruby>めなければならないことがあります。それは狐のこしらえたものを<ruby>賢<rp>（</rp><rt>かしこ</rt><rp>）</rp></ruby>いすこしも酔わない人間のお子さんが喰べて下すったという事です。そこでみなさんはこれからも、大人になってもうそをつかず人をそねまず私共狐の<ruby>今迄<rp>（</rp><rt>いままで</rt><rp>）</rp></ruby>の悪い評判をすっかり無くしてしまうだろうと思います。閉会の辞です。」",
		},
		{
			kind: "paragraph",
			html: "狐の生徒はみんな感動して両手をあげたりワーッと立ちあがりました。そしてキラキラ涙をこぼしたのです。",
		},
		{
			kind: "paragraph",
			html: "紺三郎が二人の前に来て、丁寧におじぎをして云いました。",
		},
		{
			kind: "paragraph",
			html: "「それでは。さようなら。今夜のご恩は決して忘れません。」",
		},
		{
			kind: "paragraph",
			html: "二人もおじぎをしてうちの方へ帰りました。狐の生徒たちが追いかけて来て二人のふところやかくしにどんぐりだの栗だの青びかりの石だのを入れて、",
		},
		{
			kind: "paragraph",
			html: "「そら、あげますよ。」「そら、取って下さい。」なんて云って風の様に<ruby>逃<rp>（</rp><rt>に</rt><rp>）</rp></ruby>げ帰って行きます。",
		},
		{
			kind: "paragraph",
			html: "紺三郎は笑って見ていました。",
		},
		{
			kind: "paragraph",
			html: "二人は森を出て野原を行きました。",
		},
		{
			kind: "paragraph",
			html: "その青白い雪の野原のまん中で三人の黒い<ruby>影<rp>（</rp><rt>かげ</rt><rp>）</rp></ruby>が向うから来るのを見ました。それは<ruby>迎<rp>（</rp><rt>むか</rt><rp>）</rp></ruby>いに来た兄さん達でした。",
		},
	] as readonly SampleBlock[],
	colophon: {
		cardUrl: "https://www.aozora.gr.jp/cards/000081/card45679.html",
		workLabel: "青空文庫「雪渡り」",
		details:
			"。底本：宮沢賢治『注文の多い料理店』（新潮文庫、新潮社、1990年5月25日発行、1997年5月10日17刷、校正：2004年5月20日29刷）。初出：「愛国婦人」1921（大正10）年12月号、1922（大正11）年1月号。入力：土屋隆、校正：田中敬三。青空文庫で2006年3月22日公開。青空文庫のXHTMLファイル（新字新仮名）をもとに、見出し・段落・ルビを保って整形しています。",
	},
} as const;
