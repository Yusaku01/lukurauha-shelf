import { shelfBooksLoader } from "@lukurauha/shelf/loader";
import { defineLiveCollection } from "astro:content";
import { emdashLoader } from "emdash/runtime";

export const collections = {
	_emdash: defineLiveCollection({ loader: emdashLoader() }),
	shelfBooks: defineLiveCollection({ loader: shelfBooksLoader() }),
};
