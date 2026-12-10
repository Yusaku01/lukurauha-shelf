import { animate } from "motion";

const FALL_DEG = 62;
const PAPER = "#f7f5ee";
const EDGE = "repeating-linear-gradient(90deg, #f6f2e7 0 1px, #ddd6c4 1px 2px)";

type Ease = [number, number, number, number];
const EASE_MOVE: Ease = [0.45, 0, 0.25, 1];
const EASE_FALL: Ease = [0.42, 0, 0.2, 1];
const EASE_OPEN: Ease = [0.45, 0.05, 0.18, 1];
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

const SKELETON_LINES = [38, 0, 100, 97, 100, 92, 64, 0, 100, 95, 100, 99, 88, 41, 0, 100, 98, 93];
const LINE_PX = 33;
const BONE_PX = 10.5;
const SPREAD_AT = 1100;
const PAGE_GAP = 64;

function readerSkeleton(veil: HTMLElement, vw: number, vh: number) {
	const width = Math.min(vw >= SPREAD_AT + 48 ? 1152 : 576, vw - 48);
	const spread = width > 576;
	const columns = spread ? 2 : 1;
	const columnWidth = (width - PAGE_GAP * (columns - 1)) / columns;
	const top = 52 + Math.min(40, Math.max(16, vh * 0.03));
	const ink =
		getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() || "#1e2b27";
	const layer = box({ inset: "0", opacity: "0" }, veil);
	for (let column = 0; column < columns; column++) {
		const left = (vw - width) / 2 + column * (columnWidth + PAGE_GAP);
		SKELETON_LINES.forEach((pct, row) => {
			if (!pct) return;
			box(
				{
					left: `${left}px`,
					top: `${top + row * LINE_PX + (LINE_PX - BONE_PX) / 2}px`,
					width: `${(columnWidth * pct) / 100}px`,
					height: `${row === 0 ? BONE_PX * 1.4 : BONE_PX}px`,
					borderRadius: "4px",
					background: `color-mix(in oklab, ${ink} 9%, transparent)`,
				},
				layer,
			);
		});
	}
	layer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 250, fill: "forwards" });
	layer.animate([{ filter: "opacity(1)" }, { filter: "opacity(0.45)" }, { filter: "opacity(1)" }], {
		duration: 1600,
		iterations: Infinity,
		easing: "ease-in-out",
	});
}

function openBookAnimated(link: HTMLAnchorElement, cover: HTMLElement) {
	const r = cover.getBoundingClientRect();
	const w = r.width;
	const h = r.height;
	const thickness = Math.max(6, w * 0.16);
	const vw = innerWidth;
	const vh = innerHeight;
	const root = getComputedStyle(document.documentElement);
	const surface = root.getPropertyValue("--surface").trim() || PAPER;
	const cloth = getComputedStyle(cover).backgroundColor;
	const title = cover.querySelector(".cover-title")?.textContent?.trim() ?? "";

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
	const backdrop = box({ inset: "0", background: surface, opacity: "0" }, overlay);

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
			transformOrigin: `50% 100% ${-thickness / 2}px`,
		},
		camera,
	);

	box(
		{
			inset: "0",
			background: cloth,
			borderRadius: "3px 5px 16% 3px / 3px 5px 11% 3px",
			transform: `translateZ(${-thickness}px)`,
		},
		book,
	);
	box(
		{
			left: `${-thickness / 2}px`,
			top: "0",
			width: `${thickness}px`,
			height: `${h}px`,
			background: cloth,
			transform: `translateZ(${-thickness / 2}px) rotateY(90deg)`,
			filter: "brightness(.82)",
		},
		book,
	);
	box(
		{
			left: `${w * 0.985 - thickness / 2}px`,
			top: `${h * 0.02}px`,
			width: `${thickness}px`,
			height: `${h * 0.9}px`,
			background: EDGE,
			transform: `translateZ(${-thickness / 2}px) rotateY(90deg)`,
		},
		book,
	);
	box(
		{
			left: `${w * 0.04}px`,
			top: `${h * 0.985 - thickness / 2}px`,
			width: `${w * 0.88}px`,
			height: `${thickness}px`,
			background: EDGE.replace("90deg", "0deg"),
			transform: `translateZ(${-thickness / 2}px) rotateX(90deg)`,
			filter: "brightness(.92)",
		},
		book,
	);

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

	const leaf = box(
		{
			left: "0",
			top: `${h * 0.015}px`,
			width: `${w * 0.975}px`,
			height: `${h * 0.97}px`,
			transformStyle: "preserve-3d",
			transformOrigin: "0 50%",
		},
		book,
	);
	const leafFront = box(
		{
			inset: "0",
			background: `linear-gradient(90deg, #e9e3d3, ${PAPER} 14%, ${PAPER})`,
			borderRadius: "2px 6px 14% 2px / 2px 6px 10% 2px",
			backfaceVisibility: "hidden",
		},
		leaf,
	);
	const leafShade = box({ inset: "0", background: "#0b1210", opacity: "0" }, leafFront);
	box(
		{
			inset: "0",
			transform: "rotateY(180deg)",
			background: `linear-gradient(270deg, #e9e3d3, ${PAPER} 18%, ${PAPER})`,
			borderRadius: "6px 2px 2px 14% / 6px 2px 2px 10%",
			backfaceVisibility: "hidden",
		},
		leaf,
	);
	const board = panel(cover, w, 0, w, h);
	book.append(board.node);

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

	const scale = Math.min((vh * 0.6) / h, (vw * 0.4) / w, 4.5);
	const landX = vw / 2;
	const landY = vh * 0.72;
	const dx = landX - (r.left + w / 2);
	const dy = landY - (r.top + h);
	camera.style.transformOrigin = `${landX + w * scale * 0.08}px ${landY - h * scale * 0.28}px`;

	let lift = 0;
	let move = 0;
	let fall = 0;
	let open = 0;
	let leafOpen = 0;
	let dive = 0;
	const render = () => {
		const s = 1 + (scale - 1) * move + 0.05 * lift;
		const tilt = FALL_DEG * fall - 22 * dive;
		book.style.transform = `translate3d(${dx * move}px, ${dy * move - 10 * lift}px, 0) scale(${s}) rotateX(${tilt}deg)`;

		board.node.style.transform = `rotateY(${-178 * open}deg)`;
		leaf.style.transform = `translateZ(-0.5px) rotateY(${-176 * leafOpen}deg)`;
		const turn = Math.sin(Math.min(1, open) * Math.PI);
		board.shade.style.opacity = String(0.06 * (1 - fall) + 0.28 * turn);
		board.endShade.style.opacity = String(0.3 * (1 - open));
		leafShade.style.opacity = String(0.12 * Math.sin(Math.min(1, leafOpen) * Math.PI));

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
		[track((v) => (fall = v)), [0, 1], { duration: 0.78, at: 0.12, ease: EASE_FALL }],
		[track((v) => (open = v)), [0, 1], { duration: 0.82, at: 0.86, ease: EASE_OPEN }],
		[track((v) => (leafOpen = v)), [0, 1], { duration: 0.9, at: 1.0, ease: EASE_OPEN }],
		[track((v) => (dive = v)), [0, 1], { duration: 0.52, at: 1.62, ease: EASE_DIVE }],
		[glow, { opacity: [0, 1] }, { duration: 0.3, at: 1.84 }],
		[veil, { opacity: [0, 1] }, { duration: 0.22, at: 1.98 }],
	]);

	let gone = false;
	const go = () => {
		if (gone) return;
		gone = true;
		veil.style.opacity = "1";
		readerSkeleton(veil, vw, vh);
		location.assign(link.href);
	};
	overlay.addEventListener("pointerdown", () => {
		controls.complete();
		go();
	});
	void controls.finished.then(go);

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
