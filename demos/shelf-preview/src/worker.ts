import emdashWorker from "@emdash-cms/cloudflare/worker";

import { setupGate, type SetupGateEnv } from "./setup-gate";

export default {
	...emdashWorker,
	async fetch(request, env, ctx) {
		const denied = await setupGate(request, env as SetupGateEnv);
		return denied ?? emdashWorker.fetch(request, env, ctx);
	},
} satisfies ExportedHandler;
