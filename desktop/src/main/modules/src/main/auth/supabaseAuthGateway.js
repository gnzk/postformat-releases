// src/main/auth/supabaseAuthGateway.ts
function authError(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: code === "NETWORK"
	}));
}
function base64Url(buffer) {
	return buffer.toString("base64url");
}
function mapUser(raw) {
	const user = raw && typeof raw === "object" ? raw : {};
	const metadata = user["user_metadata"] && typeof user["user_metadata"] === "object" ? user["user_metadata"] : {};
	const id = typeof user["id"] === "string" ? user["id"] : "";
	const displayName = [
		metadata["full_name"],
		metadata["global_name"],
		metadata["name"],
		metadata["user_name"],
		metadata["preferred_username"]
	].find((value) => typeof value === "string" && value.trim().length > 0) ?? "Discord";
	const avatar = metadata["avatar_url"];
	const parsed = AuthUserSchema.safeParse({
		id: id.slice(0, 128),
		provider: "discord",
		displayName: displayName.trim().slice(0, 120),
		...typeof avatar === "string" && avatar.startsWith("https://") ? { avatarUrl: avatar } : {}
	});
	if (!parsed.success) throw authError("INTERNAL", "errors.auth.invalidSession");
	return parsed.data;
}
var SupabaseAuthGateway = class {
	pending = null;
	supabaseUrl;
	anonKey;
	clock;
	fetchImpl;
	timeoutMs;
	providerCache = null;
	constructor(options) {
		if (new URL(options.supabaseUrl).protocol !== "https:") throw authError("VALIDATION", "errors.auth.supabaseInvalid");
		this.supabaseUrl = options.supabaseUrl.replace(/\/+$/, "");
		this.anonKey = options.anonKey;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		this.fetchImpl = options.fetch ?? fetch;
		this.timeoutMs = options.timeoutMs ?? 15e3;
	}
	cancel() {
		this.pending = null;
	}
	async isDiscordConfigured() {
		if (this.providerCache && this.providerCache.expiresAt > this.clock.now().getTime()) return this.providerCache.value;
		try {
			const body = await (await this.request("/auth/v1/settings", {
				method: "GET",
				headers: { apikey: this.anonKey }
			})).json();
			const external = body["external"] && typeof body["external"] === "object" ? body["external"] : {};
			const value = external["discord"] === true || Boolean(external["discord"]);
			this.providerCache = {
				value,
				expiresAt: this.clock.now().getTime() + 3e5
			};
			return value;
		} catch {
			return false;
		}
	}
	async start(redirectUrl) {
		if (new URL(redirectUrl).protocol !== "postformat:") throw authError("VALIDATION", "errors.auth.invalidRedirect");
		const verifier = base64Url((0, node_crypto.randomBytes)(32));
		const state = base64Url((0, node_crypto.randomBytes)(24));
		const challenge = base64Url((0, node_crypto.createHash)("sha256").update(verifier).digest());
		const url = new URL(`${this.supabaseUrl}/auth/v1/authorize`);
		url.searchParams.set("provider", "discord");
		url.searchParams.set("redirect_to", redirectUrl);
		url.searchParams.set("code_challenge", challenge);
		url.searchParams.set("code_challenge_method", "s256");
		url.searchParams.set("state", state);
		this.pending = {
			verifier,
			state,
			createdAt: this.clock.now().getTime()
		};
		return {
			url: url.toString(),
			state
		};
	}
	async complete(callbackUrl) {
		const flow = this.pending;
		if (!flow || this.clock.now().getTime() - flow.createdAt > 6e5) {
			this.pending = null;
			throw authError("VALIDATION", "errors.auth.noPendingFlow");
		}
		const callback = new URL(callbackUrl);
		if (callback.searchParams.get("error") ?? callback.hash.replace(/^#/, "")) {
			this.pending = null;
			throw authError("PERMISSION_DENIED", "errors.auth.loginCancelled");
		}
		const returnedState = callback.searchParams.get("state");
		if (!returnedState || returnedState !== flow.state) {
			this.pending = null;
			throw authError("PERMISSION_DENIED", "errors.auth.invalidState");
		}
		const code = callback.searchParams.get("code");
		if (!code) {
			this.pending = null;
			throw authError("VALIDATION", "errors.auth.missingCode");
		}
		try {
			const body = await (await this.request("/auth/v1/token?grant_type=pkce", {
				method: "POST",
				headers: {
					apikey: this.anonKey,
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					auth_code: code,
					code_verifier: flow.verifier
				})
			})).json();
			const tokens = this.parseTokens(body);
			this.pending = null;
			return tokens;
		} catch (cause) {
			this.pending = null;
			if (cause instanceof AppErrorException) throw cause;
			throw authError("NETWORK", "errors.auth.exchangeFailed");
		}
	}
	async refresh(refreshToken) {
		try {
			const response = await this.request("/auth/v1/token?grant_type=refresh_token", {
				method: "POST",
				headers: {
					apikey: this.anonKey,
					"Content-Type": "application/json"
				},
				body: JSON.stringify({ refresh_token: refreshToken })
			});
			return this.parseTokens(await response.json());
		} catch {
			throw authError("PERMISSION_DENIED", "errors.auth.sessionExpired");
		}
	}
	async signOut(accessToken) {
		try {
			await this.request("/auth/v1/logout", {
				method: "POST",
				headers: {
					apikey: this.anonKey,
					Authorization: `Bearer ${accessToken}`
				}
			});
		} catch {}
	}
	parseTokens(body) {
		if (typeof body.access_token !== "string" || typeof body.refresh_token !== "string" || typeof body.expires_in !== "number") throw authError("INTERNAL", "errors.auth.invalidSession");
		return {
			accessToken: body.access_token,
			refreshToken: body.refresh_token,
			expiresAt: new Date(this.clock.now().getTime() + body.expires_in * 1e3).toISOString(),
			user: mapUser(body.user)
		};
	}
	async request(path, init) {
		const controller = new AbortController();
		const timeout = setTimeout(() => controller.abort(), this.timeoutMs);
		timeout.unref?.();
		try {
			const response = await this.fetchImpl(`${this.supabaseUrl}${path}`, {
				...init,
				signal: controller.signal,
				redirect: "error"
			});
			if (!response.ok) throw authError("NETWORK", "errors.auth.requestFailed");
			return response;
		} finally {
			clearTimeout(timeout);
		}
	}
};
