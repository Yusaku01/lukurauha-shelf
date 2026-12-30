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
		languageMenuAriaLabel: (current: string) => string;
	};
	footer: {
		navAriaLabel: string;
		aboutLink: (siteTitle: string) => string;
		privacyLink: string;
	};
	home: {
		heroLine1: string;
		heroLine2: string;
		emptyLede: string;
		emptyReaderLede: string;
		guestLede: string;
		signInToAdd: string;
		writeInEditor: string;
		shelfHeading: string;
		continueSectionAriaLabel: string;
		continueReadProgress: (percentText: string) => string;
		continueMeta: (readLabel: string, openedRelative: string) => string;
		continueReading: string;
		startReading: string;
		bookCount: (count: number) => string;
		bookActionsAriaLabel: (title: string) => string;
		editBook: string;
		draftsHeading: string;
		draftLabel: string;
		draftOpenError: string;
		publishBook: string;
		publishError: string;
		loadError: string;
		reload: string;
	};
	addSheet: {
		title: string;
		closeAriaLabel: string;
		note: string;
		writeInEditor: string;
	};
	receive: {
		chooseFile: string;
		pasteSummary: string;
		textLabel: string;
		textPlaceholder: string;
		readThisText: string;
		pasteNote: string;
		note: string;
		opening: string;
		errTooLargeApi: string;
		errForbidden: string;
		errEmptyPaste: string;
		errGenericCreate: string;
		errUnsupportedFile: (filename: string) => string;
		errFileTooLarge: string;
		errEmptyFile: string;
		errPasteTooLarge: string;
		errGenericOpen: string;
		errSignInKeep: string;
	};
	sampleBook: {
		figureAriaLabel: string;
		openLinkLabel: string;
		continueLinkLabel: (progressText: string) => string;
		finishedLinkLabel: string;
		linkAriaLabel: (title: string) => string;
	};
	reader: {
		notFoundTitle: string;
		backAriaLabel: string;
		backLabel: string;
		displaySettingsAriaLabel: string;
		pageRoleDescription: string;
		previousPage: string;
		readAgain: string;
		nextPage: string;
		notFoundHeading: string;
		notFoundBody: string;
		backToShelf: string;
		edit: string;
		editAriaLabel: string;
		draftBadge: string;
		sampleBadge: string;
		draftNote: string;
		publishedNote: string;
		publish: string;
		publishing: string;
		publishError: string;
		textSize: string;
		smallerAriaLabel: string;
		largerAriaLabel: string;
		typeface: string;
		faceSans: string;
		faceSerif: string;
		lineSpacing: string;
		leadingTight: string;
		termNotes: string;
		leadingStandard: string;
		leadingRelaxed: string;
		paper: string;
		paperAuto: string;
		paperWhite: string;
		paperSepia: string;
		paperNight: string;
	};
	settings: {
		pageTitle: string;
		accountSectionHeading: string;
		accountTitle: (label: string | null) => string;
		accountStorageNote: (host: string) => string;
		manageBooks: string;
		openAdmin: string;
		signOut: string;
		signOutError: string;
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
		untitled: string;
		percent: (value: number) => string;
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
			languageMenuAriaLabel: (current) => `Language: ${current}`,
		},
		footer: {
			navAriaLabel: "Site information",
			aboutLink: (siteTitle) => `About ${siteTitle}`,
			privacyLink: "Data handling",
		},
		home: {
			heroLine1: "Turn long texts",
			heroLine2: "into page one.",
			emptyLede:
				"Research notes, drafts, and long reads. Choose a file or paste text to open straight to page one and turn at your own pace. Books are kept in this site's EmDash.",
			emptyReaderLede:
				"No books on this shelf yet. Books appear here once the site publishes them.",
			guestLede: "Anyone can read these books, one page at a time. No account needed.",
			signInToAdd: "Sign in to add books",
			writeInEditor: "Write in the EmDash editor",
			shelfHeading: "Shelf",
			continueSectionAriaLabel: "Continue reading",
			continueReadProgress: (percentText) => `${percentText} read`,
			continueMeta: (readLabel, openedRelative) => `${readLabel}, last opened ${openedRelative}`,
			continueReading: "Continue reading",
			startReading: "Start reading",
			bookCount: (count) => (count === 1 ? "1 book" : `${count} books`),
			bookActionsAriaLabel: (title) => `Actions for "${title}"`,
			editBook: "Edit in EmDash",
			draftsHeading: "Your drafts",
			draftLabel: "Draft",
			draftOpenError: "Could not open the draft. Wait a moment and try again.",
			publishBook: "Publish to the shelf",
			publishError: "Could not publish the book. Wait a moment and try again.",
			loadError: "Could not load all the books. Wait a moment and reload.",
			reload: "Reload",
		},
		addSheet: {
			title: "Add book",
			closeAriaLabel: "Close",
			note: "Added books are saved as drafts in this site's EmDash and open straight to page one. Readers cannot see them until they are published.",
			writeInEditor: "Write in the EmDash editor instead",
		},
		receive: {
			chooseFile: "Choose a file to read",
			pasteSummary: "Paste text to read",
			textLabel: "Text to read",
			textPlaceholder: "Markdown or plain text.",
			readThisText: "Read this text",
			pasteNote: "Opens as a draft. Readers cannot see it until you publish.",
			note: "Supports .md and .txt up to 900 KB.",
			opening: "Opening book…",
			errTooLargeApi: "Texts up to 900 KB can be saved.",
			errForbidden:
				"This account cannot add books. Ask the site owner for a Contributor role or above.",
			errEmptyPaste: "Paste the text you want to read.",
			errGenericCreate: "Could not open the book. Wait a moment and try again.",
			errUnsupportedFile: (filename) => `Cannot open "${filename}". Choose a .md or .txt file.`,
			errFileTooLarge: "Choose a file up to 900 KB.",
			errEmptyFile: "This file is empty.",
			errPasteTooLarge: "Paste text up to 900 KB.",
			errGenericOpen: "Could not open the book. Please try again.",
			errSignInKeep: "Sign in to add books. Copy your text before leaving this page.",
		},
		sampleBook: {
			figureAriaLabel: "Sample book",
			openLinkLabel: "Read sample in the reader",
			continueLinkLabel: (progressText) => `Continue sample (${progressText})`,
			finishedLinkLabel: "Read sample again",
			linkAriaLabel: (title) => `Read sample "${title}" in the reader`,
		},
		reader: {
			notFoundTitle: "Book not found",
			backAriaLabel: "Back to shelf",
			backLabel: "Shelf",
			displaySettingsAriaLabel: "Display settings",
			pageRoleDescription: "page",
			previousPage: "Previous page",
			readAgain: "Read again",
			nextPage: "Next page",
			notFoundHeading: "Book not found",
			notFoundBody: "It may have been unpublished or removed.",
			backToShelf: "Back to shelf",
			edit: "Edit",
			editAriaLabel: "Edit this book in EmDash",
			draftBadge: "Draft",
			sampleBadge: "Sample",
			draftNote: "Readers cannot see this yet.",
			publishedNote: "Published. Readers can now find it on the shelf.",
			publish: "Publish",
			publishing: "Publishing…",
			publishError: "Could not publish the book. Wait a moment and try again.",
			textSize: "Text size",
			smallerAriaLabel: "Decrease text size",
			largerAriaLabel: "Increase text size",
			typeface: "Typeface",
			faceSans: "Sans",
			faceSerif: "Serif",
			lineSpacing: "Line spacing",
			leadingTight: "Tight",
			termNotes: "Term explanations",
			leadingStandard: "Standard",
			leadingRelaxed: "Relaxed",
			paper: "Paper",
			paperAuto: "Auto",
			paperWhite: "White",
			paperSepia: "Warm",
			paperNight: "Night",
		},
		settings: {
			pageTitle: "Settings",
			accountSectionHeading: "Account and shelf",
			accountTitle: (label) => (label ? `${label}'s account` : "Your account"),
			accountStorageNote: (host) =>
				`Your reading position is saved to this account on ${host}. Books are managed in EmDash.`,
			manageBooks: "Manage books in EmDash",
			openAdmin: "Open EmDash",
			signOut: "Sign out",
			signOutError: "Could not sign out. Wait a moment and try again.",
			signedOutCopy: "Sign in to pick up where you left off on another device.",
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
				"Saved in this browser only, not in your account. Books stay in the language they were written in.",
			infoSectionHeadingBoth: "About and data handling",
			infoSectionHeadingAbout: "About this site",
			infoSectionHeadingPrivacy: "Data handling",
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
			untitled: "Untitled",
			percent: (value) => `${value}%`,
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
			languageMenuAriaLabel: (current) => `表示言語：${current}`,
		},
		footer: {
			navAriaLabel: "サイト情報",
			aboutLink: (siteTitle) => `${siteTitle} について`,
			privacyLink: "データの扱い",
		},
		home: {
			heroLine1: "手元の長文を、",
			heroLine2: "本の最初のページへ",
			emptyLede:
				"調べものの結果も、長いメモも。ファイルを渡すとすぐに1ページ目が開き、あとは自分のペースでめくるだけです。本はこのサイトの EmDash に保存されます。",
			emptyReaderLede: "この本棚にはまだ本がありません。サイトで公開された本がここに並びます。",
			guestLede: "ここに並ぶ本は、だれでもサインインせずに1ページずつめくって読めます。",
			signInToAdd: "サインインして本を追加",
			writeInEditor: "EmDash のエディタで書く",
			shelfHeading: "本棚",
			continueSectionAriaLabel: "続きから読む",
			continueReadProgress: (percentText) => `${percentText}まで読みました`,
			continueMeta: (readLabel, openedRelative) =>
				`${readLabel}　最後に開いたのは${openedRelative}`,
			continueReading: "続きから読む",
			startReading: "読みはじめる",
			bookCount: (count) => `${count}冊`,
			bookActionsAriaLabel: (title) => `「${title}」の操作`,
			editBook: "EmDash で編集",
			draftsHeading: "あなたの下書き",
			draftLabel: "下書き",
			draftOpenError: "下書きを開けませんでした。少し待ってから、もう一度試してください。",
			publishBook: "本棚に公開する",
			publishError: "公開できませんでした。少し待ってから、もう一度試してください。",
			loadError: "本を読み込めませんでした。少し待ってから、もう一度読み込んでください。",
			reload: "再読み込み",
		},
		addSheet: {
			title: "本を追加",
			closeAriaLabel: "閉じる",
			note: "追加した本はこのサイトの EmDash に下書きとして保存され、すぐに1ページ目が開きます。公開するまで読者には見えません。",
			writeInEditor: "EmDash のエディタで書く",
		},
		receive: {
			chooseFile: "ファイルを選んで読む",
			pasteSummary: "貼り付けて読む",
			textLabel: "読みたい文章",
			textPlaceholder: "Markdown でも、ただの文章でも。",
			readThisText: "この文章を読む",
			pasteNote: "下書きとして開きます。公開するまで読者には見えません。",
			note: ".md / .txt（900 KB まで）に対応。",
			opening: "本を開いています…",
			errTooLargeApi: "900 KB までの文章を保存できます。",
			errForbidden:
				"このアカウントでは本を追加できません。サイトの管理者に寄稿者（Contributor）以上の権限を頼んでください。",
			errEmptyPaste: "読みたい文章を貼り付けてください。",
			errGenericCreate: "本を開けませんでした。少し待ってから、もう一度試してください。",
			errUnsupportedFile: (filename) =>
				`「${filename}」は開けません。.md か .txt のファイルを選んでください。`,
			errFileTooLarge: "900 KB までのファイルを選んでください。",
			errEmptyFile: "中身が空のファイルです。",
			errPasteTooLarge: "900 KB までの文章を貼り付けてください。",
			errGenericOpen: "本を開けませんでした。もう一度選んでください。",
			errSignInKeep:
				"本を追加するにはサインインが必要です。ページを離れる前に文章をコピーしてください。",
		},
		sampleBook: {
			figureAriaLabel: "見本の本",
			openLinkLabel: "サンプルをリーダーで読む",
			continueLinkLabel: (progressText) => `サンプルの続きから読む（${progressText}）`,
			finishedLinkLabel: "サンプルをもう一度読む",
			linkAriaLabel: (title) => `見本の本「${title}」をリーダーで読む`,
		},
		reader: {
			notFoundTitle: "本が見つかりません",
			backAriaLabel: "本棚へ戻る",
			backLabel: "本棚",
			displaySettingsAriaLabel: "表示の調整",
			pageRoleDescription: "ページ",
			previousPage: "前のページ",
			readAgain: "最初から読む",
			nextPage: "次のページ",
			notFoundHeading: "この本は見つかりません",
			notFoundBody: "公開が取り下げられたか、削除された可能性があります。",
			backToShelf: "本棚へ戻る",
			edit: "編集",
			editAriaLabel: "この本を EmDash で編集",
			draftBadge: "下書き",
			sampleBadge: "見本",
			draftNote: "まだ読者には見えません。",
			publishedNote: "公開しました。読者も本棚から読めます。",
			publish: "公開する",
			publishing: "公開しています…",
			publishError: "公開できませんでした。少し待ってから、もう一度試してください。",
			textSize: "文字の大きさ",
			smallerAriaLabel: "小さく",
			largerAriaLabel: "大きく",
			typeface: "書体",
			faceSans: "ゴシック",
			faceSerif: "明朝",
			lineSpacing: "行間",
			leadingTight: "詰める",
			termNotes: "用語解説",
			leadingStandard: "標準",
			leadingRelaxed: "ゆったり",
			paper: "本の素材",
			paperAuto: "自動",
			paperWhite: "白",
			paperSepia: "生成り",
			paperNight: "夜",
		},
		settings: {
			pageTitle: "設定",
			accountSectionHeading: "アカウントと本棚",
			accountTitle: (label) => (label ? `${label} のアカウント` : "あなたのアカウント"),
			accountStorageNote: (host) =>
				`読んだ位置は ${host} のこのアカウントに保存されます。本の管理は EmDash で行います。`,
			manageBooks: "EmDash で本を管理",
			openAdmin: "EmDash を開く",
			signOut: "サインアウト",
			signOutError: "サインアウトできませんでした。少し待ってから、もう一度試してください。",
			signedOutCopy: "サインインすると、別の端末でも続きから読めます。",
			signIn: "サインイン",
			themeSectionHeading: "サイトのテーマ",
			themeLegend: "画面の色",
			themeAuto: "端末に合わせる",
			themeLight: "明るい",
			themeDark: "暗い",
			themeBrowserNote: "この設定はこのブラウザにだけ保存され、アカウントには保存されません。",
			languageSectionHeading: "表示言語",
			languageLegend: "表示言語",
			languageBrowserNote:
				"このブラウザにだけ保存され、アカウントには保存されません。本の本文や題名は変わりません。",
			infoSectionHeadingBoth: "サイト紹介とデータの扱い",
			infoSectionHeadingAbout: "サイト紹介",
			infoSectionHeadingPrivacy: "データの扱い",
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
			untitled: "無題",
			percent: (value) => `${value}%`,
		},
	},
	fr: {
		meta: {
			tagline: "Vos longs textes, dès la première page",
			description:
				"Vos longs textes, dès la première page. Une étagère de lecture calme, sur votre propre serveur.",
		},
		header: {
			shelfAriaLabel: (siteTitle) => `${siteTitle}, étagère`,
			addBook: "Ajouter un livre",
			settingsAriaLabel: "Réglages",
			languageMenuAriaLabel: (current) => `Langue : ${current}`,
		},
		footer: {
			navAriaLabel: "Informations sur le site",
			aboutLink: (siteTitle) => `À propos de ${siteTitle}`,
			privacyLink: "Gestion des données",
		},
		home: {
			heroLine1: "Vos longs textes,",
			heroLine2: "dès la première page.",
			emptyLede:
				"Notes de recherche, brouillons, longues lectures. Choisissez un fichier ou collez un texte : il s’ouvre à la première page, et vous tournez les pages à votre rythme. Les livres sont conservés dans l’EmDash de ce site.",
			emptyReaderLede:
				"Il n’y a pas encore de livre sur cette étagère. Les livres apparaissent ici dès que le site les publie.",
			guestLede: "Tout le monde peut lire ces livres, page après page, sans compte.",
			signInToAdd: "Se connecter pour ajouter des livres",
			writeInEditor: "Écrire dans l’éditeur EmDash",
			shelfHeading: "Étagère",
			continueSectionAriaLabel: "Reprendre la lecture",
			continueReadProgress: (percentText) => `Lu à ${percentText}`,
			continueMeta: (readLabel, openedRelative) => `${readLabel}, ouvert ${openedRelative}`,
			continueReading: "Reprendre la lecture",
			startReading: "Commencer la lecture",
			bookCount: (count) => (count < 2 ? `${count} livre` : `${count} livres`),
			bookActionsAriaLabel: (title) => `Actions pour « ${title} »`,
			editBook: "Modifier dans EmDash",
			draftsHeading: "Vos brouillons",
			draftLabel: "Brouillon",
			draftOpenError: "Impossible d’ouvrir le brouillon. Attendez un instant, puis réessayez.",
			publishBook: "Publier sur l’étagère",
			publishError: "Impossible de publier le livre. Attendez un instant, puis réessayez.",
			loadError: "Impossible de charger tous les livres. Attendez un instant, puis rechargez.",
			reload: "Recharger",
		},
		addSheet: {
			title: "Ajouter un livre",
			closeAriaLabel: "Fermer",
			note: "Les livres ajoutés sont enregistrés comme brouillons dans l’EmDash de ce site et s’ouvrent à la première page. Les lecteurs ne les voient pas avant leur publication.",
			writeInEditor: "Écrire plutôt dans l’éditeur EmDash",
		},
		receive: {
			chooseFile: "Choisir un fichier à lire",
			pasteSummary: "Coller un texte à lire",
			textLabel: "Texte à lire",
			textPlaceholder: "Markdown ou texte brut.",
			readThisText: "Lire ce texte",
			pasteNote: "S’ouvre comme brouillon. Les lecteurs ne le voient pas avant sa publication.",
			note: "Fichiers .md et .txt, jusqu’à 900 Ko.",
			opening: "Ouverture du livre…",
			errTooLargeApi: "Les textes peuvent être enregistrés jusqu’à 900 Ko.",
			errForbidden:
				"Ce compte ne peut pas ajouter de livres. Demandez au responsable du site un rôle de contributeur (Contributor) ou supérieur.",
			errEmptyPaste: "Collez le texte que vous voulez lire.",
			errGenericCreate: "Impossible d’ouvrir le livre. Attendez un instant, puis réessayez.",
			errUnsupportedFile: (filename) =>
				`Impossible d’ouvrir « ${filename} ». Choisissez un fichier .md ou .txt.`,
			errFileTooLarge: "Choisissez un fichier de 900 Ko au plus.",
			errEmptyFile: "Ce fichier est vide.",
			errPasteTooLarge: "Collez un texte de 900 Ko au plus.",
			errGenericOpen: "Impossible d’ouvrir le livre. Réessayez.",
			errSignInKeep:
				"Connectez-vous pour ajouter des livres. Copiez votre texte avant de quitter cette page.",
		},
		sampleBook: {
			figureAriaLabel: "Livre d’exemple",
			openLinkLabel: "Lire l’exemple",
			continueLinkLabel: (progressText) => `Reprendre l’exemple (${progressText})`,
			finishedLinkLabel: "Relire l’exemple",
			linkAriaLabel: (title) => `Lire l’exemple « ${title} »`,
		},
		reader: {
			notFoundTitle: "Livre introuvable",
			backAriaLabel: "Retour à l’étagère",
			backLabel: "Étagère",
			displaySettingsAriaLabel: "Réglages d’affichage",
			pageRoleDescription: "page",
			previousPage: "Page précédente",
			readAgain: "Relire",
			nextPage: "Page suivante",
			notFoundHeading: "Livre introuvable",
			notFoundBody: "Il a peut-être été dépublié ou supprimé.",
			backToShelf: "Retour à l’étagère",
			edit: "Modifier",
			editAriaLabel: "Modifier ce livre dans EmDash",
			draftBadge: "Brouillon",
			sampleBadge: "Exemple",
			draftNote: "Les lecteurs ne voient pas encore ce livre.",
			publishedNote: "Publié. Les lecteurs le trouvent maintenant sur l’étagère.",
			publish: "Publier",
			publishing: "Publication…",
			publishError: "Impossible de publier le livre. Attendez un instant, puis réessayez.",
			textSize: "Taille du texte",
			smallerAriaLabel: "Réduire le texte",
			largerAriaLabel: "Agrandir le texte",
			typeface: "Police",
			faceSans: "Sans empattement",
			faceSerif: "Avec empattement",
			lineSpacing: "Interligne",
			leadingTight: "Serré",
			termNotes: "Explications des termes",
			leadingStandard: "Normal",
			leadingRelaxed: "Aéré",
			paper: "Papier",
			paperAuto: "Auto",
			paperWhite: "Blanc",
			paperSepia: "Chaud",
			paperNight: "Nuit",
		},
		settings: {
			pageTitle: "Réglages",
			accountSectionHeading: "Compte et étagère",
			accountTitle: (label) => (label ? `Compte de ${label}` : "Votre compte"),
			accountStorageNote: (host) =>
				`Votre position de lecture est enregistrée dans ce compte sur ${host}. Les livres se gèrent dans EmDash.`,
			manageBooks: "Gérer les livres dans EmDash",
			openAdmin: "Ouvrir EmDash",
			signOut: "Se déconnecter",
			signOutError: "Impossible de se déconnecter. Attendez un instant, puis réessayez.",
			signedOutCopy: "Connectez-vous pour reprendre votre lecture sur un autre appareil.",
			signIn: "Se connecter",
			themeSectionHeading: "Thème du site",
			themeLegend: "Couleurs",
			themeAuto: "Système",
			themeLight: "Clair",
			themeDark: "Sombre",
			themeBrowserNote: "Enregistré dans ce navigateur seulement, pas dans votre compte.",
			languageSectionHeading: "Langue",
			languageLegend: "Langue d’affichage",
			languageBrowserNote:
				"Enregistrée dans ce navigateur seulement, pas dans votre compte. Les livres restent dans leur langue d’origine.",
			infoSectionHeadingBoth: "À propos et gestion des données",
			infoSectionHeadingAbout: "À propos de ce site",
			infoSectionHeadingPrivacy: "Gestion des données",
		},
		notFound: {
			pageTitle: "Page introuvable",
			heading: "Page introuvable",
			body: "L’adresse a peut-être changé, ou la page a été supprimée.",
			homeLink: "Aller à l’accueil",
		},
		format: {
			unread: "Non lu",
			finished: "Terminé",
			justNow: "à l’instant",
			untitled: "Sans titre",
			percent: (value) => `${value} %`,
		},
	},
};

export function getMessages(locale: ShelfLocale): ShelfMessages {
	return MESSAGES[locale];
}
