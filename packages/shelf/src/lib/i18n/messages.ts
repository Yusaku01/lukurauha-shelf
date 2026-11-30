import type { ShelfLocale } from "./locale.js";

export interface ShelfMessages {
	meta: {
		tagline: string;
		description: string;
	};
	header: {
		shelfAriaLabel: (siteTitle: string) => string;
		addBook: string;
		settingsAriaLabel: string;
		switchLanguageLabel: string;
		switchLanguageAriaLabel: string;
		switchTargetLocale: ShelfLocale;
	};
	footer: {
		navAriaLabel: string;
		aboutLink: (siteTitle: string) => string;
		privacyLink: string;
	};
	home: {
		heroLine1: string;
		heroLine2: string;
		signedOutLede: string;
		signInButton: string;
		signedOutNote: string;
		emptyLede: string;
		shelfHeading: string;
		continueSectionAriaLabel: string;
		continueReadProgress: (percentText: string) => string;
		continueMeta: (readLabel: string, openedRelative: string) => string;
		continueReading: string;
		startReading: string;
		bookCount: (count: number) => string;
		bookActionsAriaLabel: (title: string) => string;
		deleteBook: string;
		confirmDelete: (title: string) => string;
		deleteError: string;
	};
	addSheet: {
		title: string;
		closeAriaLabel: string;
		note: string;
	};
	receive: {
		chooseFile: string;
		pasteSummary: string;
		textLabel: string;
		textPlaceholder: string;
		readThisText: string;
		note: string;
		opening: string;
		errTooLargeApi: string;
		errLimitReached: string;
		errEmptyPaste: string;
		errGenericCreate: string;
		errUnsupportedFile: (filename: string) => string;
		errFileTooLarge: string;
		errEmptyFile: string;
		errPasteTooLarge: string;
		errGenericOpen: string;
	};
	sampleBook: {
		figureAriaLabel: string;
		pagerAriaLabel: string;
		heading1: string;
		part1: readonly string[];
		heading2: string;
		part2: readonly string[];
		prevAriaLabel: string;
		nextAriaLabel: string;
	};
	reader: {
		notFoundTitle: string;
		backAriaLabel: string;
		backLabel: string;
		displaySettingsAriaLabel: string;
		pageRoleDescription: string;
		notFoundHeading: string;
		notFoundBody: string;
		backToShelf: string;
		textSize: string;
		smallerAriaLabel: string;
		largerAriaLabel: string;
		typeface: string;
		faceSans: string;
		faceSerif: string;
		lineSpacing: string;
		leadingTight: string;
		leadingStandard: string;
		leadingRelaxed: string;
		paper: string;
		paperWhite: string;
		paperSepia: string;
		paperNight: string;
	};
	settings: {
		pageTitle: string;
		accountSectionHeading: string;
		accountTitle: (label: string | null) => string;
		accountStorageNote: (host: string, usage: string) => string;
		usageEmpty: string;
		usageSummary: (count: number, mbText: string) => string;
		underSmallMb: string;
		signOut: string;
		dangerSummary: string;
		dangerNote: string;
		deleteAllButton: string;
		signedOutCopy: string;
		signIn: string;
		themeSectionHeading: string;
		themeLegend: string;
		themeAuto: string;
		themeLight: string;
		themeDark: string;
		themeBrowserNote: string;
		languageSectionHeading: string;
		languageLegend: string;
		languageBrowserNote: string;
		infoSectionHeadingBoth: string;
		infoSectionHeadingAbout: string;
		infoSectionHeadingPrivacy: string;
		confirmDeleteAll: string;
		deleteAllError: string;
	};
	notFound: {
		pageTitle: string;
		heading: string;
		body: string;
		homeLink: string;
	};
	format: {
		unread: string;
		finished: string;
		justNow: string;
	};
}

const MESSAGES: Record<ShelfLocale, ShelfMessages> = {
	en: {
		meta: {
			tagline: "Turn long texts into page one",
			description: "Turn long texts into page one. A quiet, self-hosted reading shelf.",
		},
		header: {
			shelfAriaLabel: (siteTitle) => `${siteTitle} shelf`,
			addBook: "Add book",
			settingsAriaLabel: "Settings",
			switchLanguageLabel: "日本語",
			switchLanguageAriaLabel: "日本語 (Switch language to Japanese)",
			switchTargetLocale: "ja",
		},
		footer: {
			navAriaLabel: "Site information",
			aboutLink: (siteTitle) => `About ${siteTitle}`,
			privacyLink: "Data handling",
		},
		home: {
			heroLine1: "Turn long texts",
			heroLine2: "into page one.",
			signedOutLede:
				"Research notes, drafts, and long reads. Sign in to your server, pass in a text, and open straight to page one—then pick up where you left off on any device.",
			signInButton: "Sign in to open your shelf",
			signedOutNote: "Books are stored on this server under your signed-in account.",
			emptyLede:
				"Research notes, drafts, and long reads. Drop in a file or paste text to open straight to page one and turn at your own pace. Your books stay on this server's shelf.",
			shelfHeading: "Shelf",
			continueSectionAriaLabel: "Continue reading",
			continueReadProgress: (percentText) => `${percentText} read`,
			continueMeta: (readLabel, openedRelative) => `${readLabel}, last opened ${openedRelative}`,
			continueReading: "Continue reading",
			startReading: "Start reading",
			bookCount: (count) => (count === 1 ? "1 book" : `${count} books`),
			bookActionsAriaLabel: (title) => `Actions for "${title}"`,
			deleteBook: "Delete",
			confirmDelete: (title) => `Delete "${title}"?`,
			deleteError: "Could not reach the server. Wait a moment and try again.",
		},
		addSheet: {
			title: "Add book",
			closeAriaLabel: "Close",
			note: "Added books are saved to your shelf on this server and open straight to page one.",
		},
		receive: {
			chooseFile: "Choose a file to read",
			pasteSummary: "Paste text to read",
			textLabel: "Text to read",
			textPlaceholder: "Markdown or plain text.",
			readThisText: "Read this text",
			note: "Supports .md, .txt, and .html up to 900 KB. You can also drop a file anywhere on the page.",
			opening: "Opening book…",
			errTooLargeApi: "Texts up to 900 KB can be saved.",
			errLimitReached:
				"Your shelf has reached the 500-book limit. Delete a book before adding another.",
			errEmptyPaste: "Paste the text you want to read.",
			errGenericCreate: "Could not open the book. Wait a moment and try again.",
			errUnsupportedFile: (filename) =>
				`Cannot open "${filename}". Choose a .md, .txt, or .html file.`,
			errFileTooLarge: "Choose a file up to 900 KB.",
			errEmptyFile: "This file is empty.",
			errPasteTooLarge: "Paste text up to 900 KB.",
			errGenericOpen: "Could not open the book. Please try again.",
		},
		sampleBook: {
			figureAriaLabel: "Interactive sample book",
			pagerAriaLabel: "Sample book. Use arrow keys to turn pages.",
			heading1: "Quiet time to read",
			part1: [
				"In Finnish, lukurauha combines luku (reading) and rauha (peace)—quiet, unhurried time spent with a book.",
				"Long texts on a screen tend to scroll without end, making it easy to lose track of where you are.",
				"Reading one page at a time keeps your place clear as you move forward.",
				"Try turning this sample: tap the right side or swipe left to go forward, tap the left side to go back, or use the buttons below and the arrow keys.",
			],
			heading2: "Start with your own text",
			part2: [
				"Choose a file or paste research notes, drafts, or long reads, and page one opens right away.",
				"Added books and your reading position are saved on this server under your account, so you can continue on another device.",
				"That is the end of the sample. When you have something to read, open your first book from this page.",
			],
			prevAriaLabel: "Previous page",
			nextAriaLabel: "Next page",
		},
		reader: {
			notFoundTitle: "Book not found",
			backAriaLabel: "Back to shelf",
			backLabel: "Shelf",
			displaySettingsAriaLabel: "Display settings",
			pageRoleDescription: "page",
			notFoundHeading: "Book not found",
			notFoundBody: "It may have been deleted or belong to a different account.",
			backToShelf: "Back to shelf",
			textSize: "Text size",
			smallerAriaLabel: "Decrease text size",
			largerAriaLabel: "Increase text size",
			typeface: "Typeface",
			faceSans: "Sans",
			faceSerif: "Serif",
			lineSpacing: "Line spacing",
			leadingTight: "Tight",
			leadingStandard: "Standard",
			leadingRelaxed: "Relaxed",
			paper: "Paper",
			paperWhite: "White",
			paperSepia: "Warm",
			paperNight: "Night",
		},
		settings: {
			pageTitle: "Settings",
			accountSectionHeading: "Account and shelf",
			accountTitle: (label) => (label ? `${label}'s account` : "Your account"),
			accountStorageNote: (host, usage) => `Books are stored on ${host} (${usage}).`,
			usageEmpty: "no books yet",
			usageSummary: (count, mbText) => `${count === 1 ? "1 book" : `${count} books`} (${mbText})`,
			underSmallMb: "under 0.1 MB",
			signOut: "Sign out",
			dangerSummary: "Delete books stored on this server",
			dangerNote:
				"Removes every book in this account from the server. Deleted books cannot be restored.",
			deleteAllButton: "Delete all books on server",
			signedOutCopy: "Sign in to open your books and pick up where you left off on another device.",
			signIn: "Sign in",
			themeSectionHeading: "Site theme",
			themeLegend: "Color scheme",
			themeAuto: "Match device",
			themeLight: "Light",
			themeDark: "Dark",
			themeBrowserNote: "Saved in this browser only, not in your account.",
			languageSectionHeading: "Language",
			languageLegend: "Display language",
			languageBrowserNote:
				"Saved in this browser. Your books stay in the language you added them in.",
			infoSectionHeadingBoth: "About and data handling",
			infoSectionHeadingAbout: "About this site",
			infoSectionHeadingPrivacy: "Data handling",
			confirmDeleteAll: "Delete all books stored on the server?\nDeleted books cannot be restored.",
			deleteAllError: "Could not delete your books. Check your connection and try again.",
		},
		notFound: {
			pageTitle: "Page not found",
			heading: "Page not found",
			body: "The address may have changed, or the page may have been removed.",
			homeLink: "Go home",
		},
		format: {
			unread: "Unread",
			finished: "Finished",
			justNow: "just now",
		},
	},
	ja: {
		meta: {
			tagline: "手元の長文を、本の最初のページへ",
			description:
				"手元の長文を、本の最初のページへ。自分のサーバーに本を置いて読める、静かな読書ツール。",
		},
		header: {
			shelfAriaLabel: (siteTitle) => `${siteTitle} 本棚`,
			addBook: "本を追加",
			settingsAriaLabel: "設定",
			switchLanguageLabel: "English",
			switchLanguageAriaLabel: "English（表示言語を英語に切り替え）",
			switchTargetLocale: "en",
		},
		footer: {
			navAriaLabel: "サイト情報",
			aboutLink: (siteTitle) => `${siteTitle} について`,
			privacyLink: "データの扱い",
		},
		home: {
			heroLine1: "手元の長文を、",
			heroLine2: "本の最初のページへ。",
			signedOutLede:
				"調べものの結果も、長いメモも。自分のサーバーにサインインして文章を渡すと一ページ目が開き、同じアカウントでどの端末からも続きを読めます。",
			signInButton: "サインインして本棚を開く",
			signedOutNote: "本はサインインしたアカウントごとにサーバーへ保存されます。",
			emptyLede:
				"調べものの結果も、長いメモも。ファイルを渡すとすぐに一ページ目が開き、あとは自分のペースでめくるだけです。本はこのサーバーの本棚に並びます。",
			shelfHeading: "本棚",
			continueSectionAriaLabel: "続きから読む",
			continueReadProgress: (percentText) => `${percentText}まで読みました`,
			continueMeta: (readLabel, openedRelative) =>
				`${readLabel}　最後に開いたのは${openedRelative}`,
			continueReading: "続きから読む",
			startReading: "読みはじめる",
			bookCount: (count) => `${count}冊`,
			bookActionsAriaLabel: (title) => `「${title}」の操作`,
			deleteBook: "削除",
			confirmDelete: (title) => `「${title}」を削除しますか？`,
			deleteError: "通信できませんでした。少し待ってから、もう一度試してください。",
		},
		addSheet: {
			title: "本を追加",
			closeAriaLabel: "閉じる",
			note: "追加した本はサーバーの本棚に保存され、すぐに一ページ目が開きます。",
		},
		receive: {
			chooseFile: "ファイルを選んで読む",
			pasteSummary: "貼り付けて読む",
			textLabel: "読みたい文章",
			textPlaceholder: "Markdown でも、ただの文章でも。",
			readThisText: "この文章を読む",
			note: ".md / .txt / .html（900 KB まで）に対応。画面のどこへドロップしても開けます。",
			opening: "本を開いています…",
			errTooLargeApi: "900 KB までの文章を保存できます。",
			errLimitReached:
				"本棚の上限（500 冊）に達しています。不要な本を削除してから追加してください。",
			errEmptyPaste: "読みたい文章を貼り付けてください。",
			errGenericCreate: "本を開けませんでした。少し待ってから、もう一度試してください。",
			errUnsupportedFile: (filename) =>
				`「${filename}」は開けません。.md、.txt、.html のファイルを選んでください。`,
			errFileTooLarge: "900 KB までのファイルを選んでください。",
			errEmptyFile: "中身が空のファイルです。",
			errPasteTooLarge: "900 KB までの文章を貼り付けてください。",
			errGenericOpen: "本を開けませんでした。もう一度選んでください。",
		},
		sampleBook: {
			figureAriaLabel: "めくれる見本の本",
			pagerAriaLabel: "見本の本。左右の矢印キーでもページをめくれます",
			heading1: "静かに読む時間",
			part1: [
				"フィンランド語の lukurauha は、luku（読むこと）と rauha（静けさ）を合わせた言葉です。だれにも急かされず、落ち着いて本に向き合う時間を指します。",
				"画面で長い文章を読むと、縦に流れ続けて、どこまで読んだか見失いがちです。",
				"一ページずつ区切ってめくると、いま読んでいる場所と進み具合がはっきりします。",
				"この見本は、右側を押すか左へスワイプすると次のページへ進みます。左側で一つ戻り、下のボタンや左右の矢印キーでもめくれます。",
			],
			heading2: "手元の文章から",
			part2: [
				"調べもののメモや書きかけの原稿をファイルで渡すか貼り付けると、そのまま一ページ目が開きます。",
				"追加した本と読んだ位置は、サインインしたこのサーバーに保存されます。同じアカウントで開けば、別の端末でも続きから読めます。",
				"見本はここで終わりです。読みたい文章があれば、そのまま一冊目を開いてみてください。",
			],
			prevAriaLabel: "前のページ",
			nextAriaLabel: "次のページ",
		},
		reader: {
			notFoundTitle: "本が見つかりません",
			backAriaLabel: "本棚へ戻る",
			backLabel: "本棚",
			displaySettingsAriaLabel: "表示の調整",
			pageRoleDescription: "ページ",
			notFoundHeading: "この本は見つかりません",
			notFoundBody: "削除されたか、別のアカウントの本棚にある可能性があります。",
			backToShelf: "本棚へ戻る",
			textSize: "文字の大きさ",
			smallerAriaLabel: "小さく",
			largerAriaLabel: "大きく",
			typeface: "書体",
			faceSans: "ゴシック",
			faceSerif: "明朝",
			lineSpacing: "行間",
			leadingTight: "詰める",
			leadingStandard: "標準",
			leadingRelaxed: "ゆったり",
			paper: "紙",
			paperWhite: "白",
			paperSepia: "生成り",
			paperNight: "夜",
		},
		settings: {
			pageTitle: "設定",
			accountSectionHeading: "アカウントと本棚",
			accountTitle: (label) => (label ? `${label} のアカウント` : "あなたのアカウント"),
			accountStorageNote: (host, usage) =>
				`本は ${host} のサーバーに保存されています（${usage}）。`,
			usageEmpty: "まだ本はありません",
			usageSummary: (count, mbText) => `${count}冊（${mbText}）`,
			underSmallMb: "0.1 MB 未満",
			signOut: "サインアウト",
			dangerSummary: "サーバーに預けた本を消す",
			dangerNote: "サーバーからこのアカウントの本をすべて削除します。消した本は元に戻せません。",
			deleteAllButton: "サーバーの本をすべて削除",
			signedOutCopy: "本を開いたり、別の端末で続きを読んだりするにはサインインが必要です。",
			signIn: "サインイン",
			themeSectionHeading: "サイトのテーマ",
			themeLegend: "画面の色",
			themeAuto: "端末に合わせる",
			themeLight: "明るい",
			themeDark: "暗い",
			themeBrowserNote: "この設定はこのブラウザにだけ保存され、アカウントには保存されません。",
			languageSectionHeading: "表示言語",
			languageLegend: "表示言語",
			languageBrowserNote: "このブラウザに保存されます。追加した本の本文や題名は変わりません。",
			infoSectionHeadingBoth: "サイト紹介とデータの扱い",
			infoSectionHeadingAbout: "サイト紹介",
			infoSectionHeadingPrivacy: "データの扱い",
			confirmDeleteAll: "サーバーに預けた本をすべて削除しますか？\n消した本は元に戻せません。",
			deleteAllError: "削除できませんでした。通信を確かめて、もう一度試してください。",
		},
		notFound: {
			pageTitle: "ページが見つかりません",
			heading: "このページはありません",
			body: "アドレスが変わったか、削除されたページです。",
			homeLink: "ホームへ",
		},
		format: {
			unread: "未読",
			finished: "読了",
			justNow: "たった今",
		},
	},
};

export function getMessages(locale: ShelfLocale): ShelfMessages {
	return MESSAGES[locale];
}
