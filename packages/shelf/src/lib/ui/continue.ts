import type { ReadingRecord } from "../book/types.js";

export function pickContinue<T extends { record: ReadingRecord }>(
	opened: readonly T[],
): T | undefined {
	const ratioOf = (item: T) => item.record.progress?.ratio ?? 0;
	return (
		opened.find((item) => ratioOf(item) > 0 && ratioOf(item) < 1) ??
		opened.find((item) => ratioOf(item) === 0)
	);
}
