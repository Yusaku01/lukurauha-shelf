import emdashWorker from "@emdash-cms/cloudflare/worker";

import { ownerGate, type OwnerGateEnv } from "./owner-gate";

export default {
	...emdashWorker,
	async fetch(request, env, ctx) {
		const denied = await ownerGate(request, env as OwnerGateEnv);
		return denied ?? emdashWorker.fetch(request, env, ctx);
	},
} satisfies ExportedHandler;
