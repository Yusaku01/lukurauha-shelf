/**
 * The "open a book" animation on the shelf.
 *
 * 1. tap → 2. the book falls back onto the table → 3. the cover opens softly →
 * 4. the spread settles → 5. the camera dives into the page and the scene goes white →
 * 6. the reader appears (a cross-document view transition fades the white away).
 *
 * The book is a 3D stand-in built over the tapped cover: a block with thickness, page
 * edges, a two-panel cover that bends like board and paper, light and a table shadow.
 * The reader page is usually prerendered already (speculation rules on the shelf), so
 * navigation lands at the end of the white.
 */
import { animate } from "motion";

const FALL_DEG = 62;
/** The cover bends in two panels; the outer one lags behind to look like paper. */
const HINGE = 0.56;
const PAPER = "#f7f5ee";
const EDGE = "repeating-linear-gradient(90deg, #f6f2e7 0 1px, #ddd6c4 1px 2px)";

type Ease = [number, number, number, number];
const EASE_MOVE: Ease = [0.45, 0, 0.25, 1];
const EASE_OPEN: Ease = [0.3, 0.65, 0.25, 1];
const EASE_DIVE: Ease = [0.6, 0, 0.85, 0.3];

type Style = Partial<CSSStyleDeclaration>;

function box(style: Style, parent?: HTMLElement) {
	const node = document.createElement("div");
	node.style.position = "absolute";
	Object.assign(node.style, style);
	parent?.append(node);
	return node;
}

interface Panel {
	node: HTMLElement;
	shade: HTMLElement;
	endShade: HTMLElement;
}

/** One panel of the front board: the cloth outside, the endpaper inside. */
function panel(cover: HTMLElement, width: number, offset: number, w: number, h: number): Panel {
	const node = box({
		left: "0",
		top: "0",
		width: `${width}px`,
		height: `${h}px`,
		transformStyle: "preserve-3d",
		transformOrigin: "0 50%",
	});
	const front = box({ inset: "0", overflow: "hidden", backfaceVisibility: "hidden" }, node);
	const cloth = cover.cloneNode(true) as HTMLElement;
	Object.assign(cloth.style, {
		position: "absolute",
		left: `${-offset}px`,
		top: "0",
		width: `${w}px`,
		height: `${h}px`,
		margin: "0",
		boxShadow: "none",
		viewTransitionName: "none",
	});
	front.append(cloth);
	// Light from above: a sheen while the book lies, darker as the board turns away.
	const shade = box({ inset: "0", background: "#0b1210", opacity: "0" }, front);
	const back = box(
		{
			inset: "0",
			transform: "rotateY(180deg)",
			backfaceVisibility: "hidden",
			background: `linear-gradient(270deg, #e6dfcd, ${PAPER} 22%, #f2eee3)`,
		},
		node,
	);
	const endShade = box({ inset: "0", background: "#1e2b27", opacity: "0" }, back);
	return { node, shade, endShade };
}

function openBookAnimated(link: HTMLAnchorElement, cover: HTMLElement) {
	const r = cover.getBoundingClientRect();
	const w = r.width;
	const h = r.height;
	const d = Math.max(6, w * 0.16); // thickness
	const vw = innerWidth;
	const vh = innerHeight;
	const root = getComputedStyle(document.documentElement);
	const surface = root.getPropertyValue("--surface").trim() || PAPER;
	const cloth = getComputedStyle(cover).backgroundColor;
	const title = cover.textContent?.trim() ?? "";

	const overlay = box({
		position: "fixed",
		inset: "0",
		zIndex: "1000",
		perspective: `${Math.max(vw, vh) * 1.4}px`,
		perspectiveOrigin: "50% 40%",
		cursor: "pointer",
		overflow: "hidden",
	});
	overlay.setAttribute("aria-hidden", "true");
	// The shelf recedes behind the book: a wash of the page color.
	const backdrop = box({ inset: "0", background: surface, opacity: "0" }, overlay);

	// Contact shadow on the table, under where the book will lie. Kept out of the 3D
	// space so it always sits under the book.
	const shadow = box(
		{
			left: "0",
			top: "0",
			width: `${w * 1.5}px`,
			height: `${h * 0.9}px`,
			borderRadius: "50%",
			background: "radial-gradient(closest-side, rgba(20,28,25,.38), rgba(20,28,25,0))",
			opacity: "0",
			filter: "blur(8px)",
		},
		overlay,
	);
	const camera = box(
		{ inset: "0", transformStyle: "preserve-3d", transformOrigin: "50% 50%" },
		overlay,
	);

	const book = box(
		{
			left: `${r.left}px`,
			top: `${r.top}px`,
			width: `${w}px`,
			height: `${h}px`,
			transformStyle: "preserve-3d",
			transformOrigin: `50% 100% ${-d / 2}px`,
		},
		camera,
	);

	// Back board, spine, and the page edges, so the block has real thickness.
	box(
		{
			inset: "0",
			background: cloth,
			borderRadius: "3px 5px 16% 3px / 3px 5px 11% 3px",
			transform: `translateZ(${-d}px)`,
		},
		book,
	);
	box(
		{
			left: `${-d / 2}px`,
			top: "0",
			width: `${d}px`,
			height: `${h}px`,
			background: cloth,
			transform: `translateZ(${-d / 2}px) rotateY(90deg)`,
			filter: "brightness(.82)",
		},
		book,
	);
	box(
		{
			left: `${w * 0.985 - d / 2}px`,
			top: `${h * 0.02}px`,
			width: `${d}px`,
			height: `${h * 0.9}px`,
			background: EDGE,
			transform: `translateZ(${-d / 2}px) rotateY(90deg)`,
		},
		book,
	);
	box(
		{
			left: `${w * 0.04}px`,
			top: `${h * 0.985 - d / 2}px`,
			width: `${w * 0.88}px`,
			height: `${d}px`,
			background: EDGE.replace("90deg", "0deg"),
			transform: `translateZ(${-d / 2}px) rotateX(90deg)`,
			filter: "brightness(.92)",
		},
		book,
	);

	// The first page: the book's real title, then a few ragged lines of text.
	const page = box(
		{
			inset: "1.5% 1.5% 1.5% 3%",
			background: `linear-gradient(90deg, #e7e1d1, ${PAPER} 10%, ${PAPER})`,
			borderRadius: "2px 6px 14% 2px / 2px 6px 10% 2px",
			transform: "translateZ(-1px)",
			overflow: "hidden",
			padding: `${h * 0.16}px ${w * 0.14}px 0 ${w * 0.16}px`,
			boxSizing: "border-box",
		},
		book,
	);
	const heading = document.createElement("div");
	heading.textContent = title;
	Object.assign(heading.style, {
		fontFamily: "var(--font-book-stack)",
		fontWeight: "600",
		fontSize: `${Math.max(5, w * 0.072)}px`,
		lineHeight: "1.35",
		color: "#1e2b27",
		marginBottom: `${h * 0.05}px`,
		display: "-webkit-box",
		webkitLineClamp: "2",
		webkitBoxOrient: "vertical",
		overflow: "hidden",
	});
	page.append(heading);
	const widths = [100, 96, 100, 88, 99, 62, 0, 100, 94, 100, 71];
	for (const width of widths) {
		const line = document.createElement("div");
		Object.assign(line.style, {
			height: `${Math.max(1, h * 0.012)}px`,
			width: `${width}%`,
			marginBottom: `${h * 0.032}px`,
			borderRadius: "1px",
			background: width ? "rgba(44,58,53,.42)" : "transparent",
		});
		page.append(line);
	}

	const wA = w * HINGE;
	const outer = panel(cover, wA, 0, w, h);
	const inner = panel(cover, w - wA, wA, w, h);
	book.append(outer.node, inner.node);

	const glow = box(
		{
			inset: "0",
			opacity: "0",
			pointerEvents: "none",
			background:
				"radial-gradient(circle at 50% 48%, rgba(255,255,255,.96), rgba(255,255,255,.55) 38%, rgba(255,255,255,0) 72%)",
		},
		overlay,
	);
	const veil = box(
		{ inset: "0", background: surface, opacity: "0", pointerEvents: "none" },
		overlay,
	);

	// Where the book lands: centered and large, as if looking down at it on a table.
	const scale = Math.min((vh * 0.6) / h, (vw * 0.4) / w, 4.5);
	const landX = vw / 2;
	const landY = vh * 0.72;
	const dx = landX - (r.left + w / 2);
	const dy = landY - (r.top + h);
	// The open page as seen lying on the table: about a quarter of its height above the landing edge.
	camera.style.transformOrigin = `${landX + w * scale * 0.08}px ${landY - h * scale * 0.28}px`;

	let lift = 0;
	let move = 0;
	let fall = 0;
	let open = 0;
	let bend = 0;
	let dive = 0;
	const render = () => {
		const s = 1 + (scale - 1) * move + 0.05 * lift;
		const tilt = FALL_DEG * fall - 22 * dive;
		book.style.transform = `translate3d(${dx * move}px, ${dy * move - 10 * lift}px, 0) scale(${s}) rotateX(${tilt}deg)`;

		const a = -176 * open;
		outer.node.style.transform = `rotateY(${a}deg)`;
		inner.node.style.transform = `rotateY(${a}deg) translateX(${wA}px) rotateY(${bend}deg)`;
		// Cloth catches light as the book lies down, then darkens as the board turns over.
		const turn = Math.sin(Math.min(1, open) * Math.PI * 0.5);
		outer.shade.style.opacity = String(0.08 * (1 - fall) + 0.45 * turn);
		inner.shade.style.opacity = String(0.08 * (1 - fall) + 0.5 * turn);
		outer.endShade.style.opacity = String(0.35 * (1 - open));
		inner.endShade.style.opacity = String(0.35 * (1 - open) + 0.012 * Math.abs(bend));

		const sw = w * scale * (1 + 0.6 * open);
		shadow.style.width = `${sw}px`;
		shadow.style.height = `${h * scale * 0.55}px`;
		shadow.style.transform = `translate3d(${landX - sw / 2}px, ${landY - h * scale * 0.55}px, 0)`;
		shadow.style.opacity = String(fall * (1 - dive));
		backdrop.style.opacity = String(0.88 * move);

		camera.style.transform = `scale(${1 + 6 * dive * dive})`;
	};
	render();

	cover.style.visibility = "hidden";
	document.body.append(overlay);

	const track = (set: (v: number) => void) => (v: number) => {
		set(v);
		render();
	};

	const controls = animate([
		[track((v) => (lift = v)), [0, 1, 0], { duration: 0.26, at: 0 }],
		[track((v) => (move = v)), [0, 1], { duration: 0.8, at: 0.08, ease: EASE_MOVE }],
		// Falls with gravity, lands, settles with a small bounce.
		[
			track((v) => (fall = v)),
			[0, 1, 0.965, 1],
			{
				duration: 0.85,
				at: 0.12,
				times: [0, 0.62, 0.82, 1],
				ease: ["easeIn", "easeOut", "easeInOut"],
			},
		],
		[track((v) => (open = v)), [0, 1], { duration: 0.56, at: 0.97, ease: EASE_OPEN }],
		[track((v) => (bend = v)), [0, 38, -6, 0], { duration: 0.7, at: 0.97, ease: "easeOut" }],
		[track((v) => (dive = v)), [0, 1], { duration: 0.52, at: 1.55, ease: EASE_DIVE }],
		[glow, { opacity: [0, 1] }, { duration: 0.3, at: 1.77 }],
		[veil, { opacity: [0, 1] }, { duration: 0.22, at: 1.91 }],
	]);

	let gone = false;
	const go = () => {
		if (gone) return;
		gone = true;
		location.assign(link.href);
	};
	overlay.addEventListener("pointerdown", () => {
		controls.complete();
		go();
	});
	void controls.finished.then(go);

	// Coming back with the back button restores this page from the bfcache: clean up.
	addEventListener(
		"pageshow",
		(e) => {
			if (!e.persisted) return;
			overlay.remove();
			cover.style.visibility = "";
		},
		{ once: true },
	);
}

export function bindOpenBook(root: ParentNode = document) {
	const reduced = matchMedia("(prefers-reduced-motion: reduce)");
	root.querySelectorAll<HTMLAnchorElement>("a[data-book-link]").forEach((link) => {
		link.addEventListener("click", (e) => {
			const cover = link.querySelector<HTMLElement>(".cover");
			if (!cover) return;
			const plain = e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
			if (!plain || reduced.matches) {
				// Default navigation; the cover morphs into the page frame instead.
				document
					.querySelectorAll<HTMLElement>(".cover")
					.forEach((c) => (c.style.viewTransitionName = ""));
				cover.style.viewTransitionName = `book-${link.dataset.bookLink}`;
				return;
			}
			e.preventDefault();
			openBookAnimated(link, cover);
		});
	});
}
