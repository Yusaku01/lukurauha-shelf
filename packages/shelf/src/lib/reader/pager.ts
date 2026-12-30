const NON_WHITESPACE = /\S/;
const WHITESPACE = /\s/;

export interface PagerOptions {
	gap?: number;
	spreadAt?: number;
	onChange?: (state: PagerState, navigated: boolean) => void;
}

export interface PagerState {
	page: number;
	pages: number;
	ratio: number;
}

export class Pager {
	private page = 0;
	private pages = 1;
	private step = 0;
	private ro: ResizeObserver;
	private raf = 0;
	private held: Range | null = null;

	constructor(
		private viewport: HTMLElement,
		private track: HTMLElement,
		private opts: PagerOptions = {},
	) {
		this.ro = new ResizeObserver(() => this.schedule());
		this.ro.observe(viewport);
		track.addEventListener("load", () => this.schedule(), true);
		track.addEventListener("error", () => this.schedule(), true);
		track.addEventListener("transitionend", (e) => {
			if (e.target === track && e.propertyName === "transform") this.hold();
		});
		viewport.addEventListener("scroll", () => this.syncScroll());
		track.addEventListener("focusin", (e) => {
			if (e.target instanceof Element) this.reveal(e.target);
		});
	}

	private syncScroll() {
		if (!this.viewport.scrollLeft && !this.viewport.scrollTop) return;
		this.viewport.scrollLeft = 0;
		this.viewport.scrollTop = 0;
		if (document.activeElement instanceof Element) this.reveal(document.activeElement);
	}

	private reveal(el: Element) {
		if (this.viewport.scrollLeft) this.viewport.scrollLeft = 0;
		if (this.viewport.scrollTop) this.viewport.scrollTop = 0;
		if (!this.step || el === this.track || !this.track.contains(el)) return;
		const rects = el.getClientRects();
		if (!rects.length) return;
		const box = this.track.getBoundingClientRect();
		const rtl = this.isRtl();
		let first = -1;
		for (const rect of rects) {
			if (!rect.width && !rect.height) continue;
			const edge = rtl ? box.right - rect.right : rect.left - box.left;
			const target = Math.min(Math.max(0, Math.floor((edge + 1) / this.step)), this.pages - 1);
			if (target === this.page) return;
			if (first < 0) first = target;
		}
		if (first >= 0) this.go(first);
	}

	private schedule() {
		cancelAnimationFrame(this.raf);
		this.raf = requestAnimationFrame(() => this.reflow());
	}

	private isRtl() {
		return getComputedStyle(this.track).direction === "rtl";
	}

	private nonEmptyRects(rects: DOMRectList): DOMRect[] {
		return [...rects].filter((r) => r.width > 0 || r.height > 0);
	}

	private elementRects(el: Element, probe: Range): DOMRect[] {
		const rects = this.nonEmptyRects(el.getClientRects());
		if (rects.length) return rects;
		probe.selectNodeContents(el);
		return this.nonEmptyRects(probe.getClientRects());
	}

	private findVisibleText(
		root: Node,
		box: DOMRect,
		overlaps: (rect: DOMRect) => boolean,
		probe: Range,
	): Range | null {
		const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
		for (let node = walker.nextNode(); node; node = walker.nextNode()) {
			if (!(node instanceof Text) || !NON_WHITESPACE.test(node.data)) continue;
			probe.selectNodeContents(node);
			if (![...probe.getClientRects()].some(overlaps)) continue;
			let lo = 0;
			let hi = node.data.length;
			while (lo < hi) {
				let mid = (lo + hi) >> 1;
				const code = node.data.charCodeAt(mid);
				if (mid > lo && code >= 0xdc00 && code <= 0xdfff) mid -= 1;
				let at = mid;
				while (at < hi && WHITESPACE.test(node.data.charAt(at))) at += 1;
				if (at === hi) {
					hi = mid;
					continue;
				}
				const atCode = node.data.charCodeAt(at);
				const end = at + (atCode >= 0xd800 && atCode <= 0xdbff ? 2 : 1);
				probe.setStart(node, at);
				probe.setEnd(node, end);
				const rects = this.nonEmptyRects(probe.getClientRects());
				if (rects.length > 0 && rects.every((r) => r.right <= box.left + 1)) {
					lo = end;
				} else {
					hi = at;
				}
			}
			while (lo < node.data.length && WHITESPACE.test(node.data.charAt(lo))) lo += 1;
			if (lo >= node.data.length) continue;
			const startCode = node.data.charCodeAt(lo);
			const end = lo + (startCode >= 0xd800 && startCode <= 0xdbff ? 2 : 1);
			probe.setStart(node, lo);
			probe.setEnd(node, end);
			if ([...probe.getClientRects()].some(overlaps)) return probe;
		}
		return null;
	}

	currentPassage(): Range | null {
		if (this.isRtl()) return null;
		const viewportBox = this.viewport.getBoundingClientRect();
		const trackBox = this.track.getBoundingClientRect();
		const left = this.step > 0 ? trackBox.left + this.page * this.step : viewportBox.left;
		const box = new DOMRect(left, viewportBox.top, viewportBox.width, viewportBox.height);
		const overlaps = (rect: DOMRect) =>
			rect.width > 0 &&
			rect.height > 0 &&
			rect.right > box.left + 1 &&
			rect.left < box.right - 1 &&
			rect.bottom > box.top &&
			rect.top < box.bottom;
		const probe = document.createRange();
		let container: Element = this.track;
		while (
			container.children.length === 1 &&
			[...container.childNodes].every((n) => !(n instanceof Text) || !NON_WHITESPACE.test(n.data))
		) {
			const only = container.children.item(0);
			if (!only) break;
			container = only;
		}
		const hasDirectText = [...container.childNodes].some(
			(n) => n instanceof Text && NON_WHITESPACE.test(n.data),
		);
		if (!hasDirectText && container.children.length > 0) {
			const children = container.children;
			let lo = 0;
			let hi = children.length;
			while (lo < hi) {
				const mid = (lo + hi) >> 1;
				let at = mid;
				let rects: DOMRect[] = [];
				while (at < hi) {
					const child = children.item(at);
					if (!child) break;
					rects = this.elementRects(child, probe);
					if (rects.length > 0) break;
					at += 1;
				}
				if (at === hi) {
					hi = mid;
				} else if (rects.every((r) => r.right <= box.left + 1)) {
					lo = at + 1;
				} else {
					hi = at;
				}
			}
			for (let i = lo; i < children.length; i += 1) {
				const child = children.item(i);
				if (!child) break;
				const rects = this.elementRects(child, probe);
				if (rects.length > 0 && rects.every((r) => r.left >= box.right - 1)) break;
				const found = this.findVisibleText(child, box, overlaps, probe);
				if (found) return found;
			}
			return null;
		}
		return this.findVisibleText(container, box, overlaps, probe);
	}

	currentOffset(): number | undefined {
		if (this.pages <= 1 || this.isRtl()) return undefined;
		if (this.page <= 0) return 0;
		this.hold();
		const range = this.held;
		if (!range || !(range.startContainer instanceof Text)) return undefined;
		const prefix = document.createRange();
		prefix.setStart(this.track, 0);
		prefix.setEnd(range.startContainer, range.startOffset);
		return prefix.toString().length;
	}

	private rangeAtOffset(offset: number): Range | null {
		const walker = document.createTreeWalker(this.track, NodeFilter.SHOW_TEXT);
		for (let node = walker.nextNode(); node; node = walker.nextNode()) {
			if (!(node instanceof Text)) continue;
			if (offset < node.length) {
				const range = document.createRange();
				range.setStart(node, offset);
				range.setEnd(node, offset + 1);
				return range;
			}
			offset -= node.length;
		}
		return null;
	}

	hold() {
		this.held ??= this.currentPassage();
	}

	reflow() {
		this.hold();
		this.layout();
		const rect = this.held?.getClientRects()[0];
		if (!rect || !this.step) return;
		const offset = rect.left - this.viewport.getBoundingClientRect().left + this.page * this.step;
		this.move(Math.floor((offset + 1) / this.step));
	}

	layout(keepRatio?: number, keepOffset?: number) {
		const w = this.viewport.clientWidth;
		const h = this.viewport.clientHeight;
		if (!w || !h) return;
		const targetRatio = keepRatio ?? this.ratio;
		const gap = this.opts.gap ?? 48;
		const spread = !!this.opts.spreadAt && w >= this.opts.spreadAt;
		const colW = spread ? (w - gap) / 2 : w;
		this.track.style.columnWidth = `${colW}px`;
		this.track.style.columnGap = `${gap}px`;
		this.track.style.setProperty("--page-h", `${h}px`);
		this.viewport.dataset.spread = spread ? "true" : "false";
		this.step = w + gap;
		this.viewport.dataset.instant = "";
		const cols = Math.max(1, Math.round((this.track.scrollWidth + gap) / (colW + gap)));
		this.pages = Math.max(1, Math.ceil(cols / (spread ? 2 : 1)));
		if (keepRatio !== undefined || keepOffset !== undefined) this.held = null;
		let targetPage = Math.round(targetRatio * (this.pages - 1));
		if (keepOffset !== undefined && !this.isRtl()) {
			if (keepOffset <= 0) {
				targetPage = 0;
			} else {
				const range = this.rangeAtOffset(keepOffset);
				const rect = range ? this.nonEmptyRects(range.getClientRects())[0] : undefined;
				if (range && rect && this.step > 0) {
					const edge = rect.left - this.track.getBoundingClientRect().left;
					targetPage = Math.min(Math.max(0, Math.floor((edge + 1) / this.step)), this.pages - 1);
					this.held = range;
				}
			}
		}
		this.move(targetPage);
		if (keepRatio !== undefined || keepOffset !== undefined) this.hold();
		requestAnimationFrame(() => delete this.viewport.dataset.instant);
	}

	get ratio() {
		return this.pages > 1 ? this.page / (this.pages - 1) : 0;
	}

	get state(): PagerState {
		return { page: this.page, pages: this.pages, ratio: this.ratio };
	}

	go(page: number) {
		const target = Math.min(Math.max(0, page), this.pages - 1);
		if (target !== this.page) this.held = null;
		this.move(target, target !== this.page);
		if (this.viewport.dataset.instant !== undefined) this.hold();
	}

	private move(page: number, navigated = false) {
		this.page = Math.min(Math.max(0, page), this.pages - 1);
		const dir = this.isRtl() ? 1 : -1;
		this.track.style.transform = `translate3d(${dir * this.page * this.step}px,0,0)`;
		this.opts.onChange?.(this.state, navigated);
	}

	next() {
		if (this.page < this.pages - 1) this.go(this.page + 1);
		return this.page;
	}

	prev() {
		if (this.page > 0) this.go(this.page - 1);
		return this.page;
	}
}

export function bindPagerInput(
	pager: Pager,
	surface: HTMLElement,
	opts: { onTapCenter?: () => void } = {},
) {
	const onKey = (e: KeyboardEvent) => {
		if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
		const t = e.target as HTMLElement | null;
		if (t?.closest("input, textarea, select, [contenteditable], dialog, [popover]")) return;
		if (e.key === " " && t?.closest("a[href], button, summary")) return;
		if (["ArrowRight", "PageDown", " ", "j"].includes(e.key) && !(e.key === " " && e.shiftKey)) {
			e.preventDefault();
			pager.next();
		} else if (["ArrowLeft", "PageUp", "k"].includes(e.key) || (e.key === " " && e.shiftKey)) {
			e.preventDefault();
			pager.prev();
		} else if (e.key === "Home") {
			pager.go(0);
		} else if (e.key === "End") {
			pager.go(Number.MAX_SAFE_INTEGER);
		}
	};

	const hasOpenOverlay = () =>
		Boolean(surface.ownerDocument.querySelector(":popover-open, dialog[open]"));
	let gestureId: number | null = null;
	let x0 = 0;
	let y0 = 0;
	let t0 = 0;
	const onDown = (e: PointerEvent) => {
		if (!e.isPrimary || e.button !== 0 || hasOpenOverlay()) {
			gestureId = null;
			return;
		}
		gestureId = e.pointerId;
		x0 = e.clientX;
		y0 = e.clientY;
		t0 = performance.now();
	};
	const onCancel = (e: PointerEvent) => {
		if (e.pointerId === gestureId) gestureId = null;
	};
	const onUp = (e: PointerEvent) => {
		if (e.pointerId !== gestureId) return;
		gestureId = null;
		if (hasOpenOverlay()) return;
		const dx = e.clientX - x0;
		const dy = e.clientY - y0;
		const dt = performance.now() - t0;
		if ((e.target as HTMLElement).closest("a, button, summary, img")) return;
		const selection = surface.ownerDocument.getSelection();
		if (selection && (!selection.isCollapsed || selection.toString())) return;
		if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4 && dt < 700) {
			if (dx < 0) pager.next();
			else pager.prev();
			return;
		}
		if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
			const rect = surface.getBoundingClientRect();
			const x = (e.clientX - rect.left) / rect.width;
			if (x < 0.3) pager.prev();
			else if (x > 0.7) pager.next();
			else opts.onTapCenter?.();
		}
	};

	window.addEventListener("keydown", onKey);
	surface.addEventListener("pointerdown", onDown);
	surface.addEventListener("pointercancel", onCancel);
	surface.addEventListener("pointerup", onUp);
	return () => {
		window.removeEventListener("keydown", onKey);
		surface.removeEventListener("pointerdown", onDown);
		surface.removeEventListener("pointercancel", onCancel);
		surface.removeEventListener("pointerup", onUp);
	};
}
