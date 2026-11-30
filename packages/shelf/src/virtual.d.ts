/// <reference types="astro/client" />

declare module "virtual:lukurauha-shelf/config" {
	const config: import("@lukurauha/shelf").ResolvedShelfConfig;
	export default config;
}

declare module "virtual:lukurauha-shelf/user-css" {}

declare module "virtual:lukurauha-shelf/components/Header" {
	import type { AstroComponentFactory } from "astro/runtime/server/index.js";
	const Header: AstroComponentFactory;
	export default Header;
}

declare module "virtual:lukurauha-shelf/components/Footer" {
	import type { AstroComponentFactory } from "astro/runtime/server/index.js";
	const Footer: AstroComponentFactory;
	export default Footer;
}

declare module "virtual:lukurauha-shelf/components/Logo" {
	import type { AstroComponentFactory } from "astro/runtime/server/index.js";
	const Logo: AstroComponentFactory;
	export default Logo;
}

declare module "virtual:lukurauha-shelf/components/Head" {
	import type { AstroComponentFactory } from "astro/runtime/server/index.js";
	const Head: AstroComponentFactory;
	export default Head;
}
