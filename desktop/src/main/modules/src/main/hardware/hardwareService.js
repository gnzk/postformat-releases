// src/main/hardware/hardwareService.ts
var DEFAULT_MAX_AGE_MS = 6e5;
/**
* Detecta hardware no máximo uma vez por vez, reutiliza o cache recente e só
* devolve perfil antigo quando uma nova detecção falha. Nunca inventa dados.
*/
var CachedHardwareService = class {
	detector;
	cache;
	clock;
	logger;
	maxAgeMs;
	inFlight = null;
	constructor(options) {
		if (options.maxAgeMs !== void 0 && (!Number.isFinite(options.maxAgeMs) || options.maxAgeMs <= 0)) throw new AppErrorException(createAppError({
			code: "VALIDATION",
			messageKey: "errors.hardware.invalidCacheAge",
			retryable: false
		}));
		this.detector = options.detector;
		this.cache = options.cache;
		this.clock = options.clock;
		this.logger = options.logger;
		this.maxAgeMs = options.maxAgeMs ?? DEFAULT_MAX_AGE_MS;
	}
	detect(force = false) {
		if (this.inFlight) return this.inFlight;
		const task = this.detectInternal(force);
		this.inFlight = task;
		const clear = () => {
			if (this.inFlight === task) this.inFlight = null;
		};
		task.then(clear, clear);
		return task;
	}
	async getCached() {
		try {
			return await this.cache.read();
		} catch {
			this.logger?.warn("hardware.cache_read_failed");
			return null;
		}
	}
	async detectInternal(force) {
		let cached = null;
		try {
			cached = await this.cache.read();
		} catch {
			this.logger?.warn("hardware.cache_read_failed");
		}
		if (!force && cached && this.isFresh(cached)) return cached;
		try {
			const profile = await this.detector.detect();
			try {
				await this.cache.write(profile);
			} catch {
				this.logger?.warn("hardware.cache_write_failed");
			}
			this.logger?.info("hardware.detected", {
				gpuCount: profile.gpus.length,
				monitorCount: profile.monitors.length,
				warningCount: profile.warnings.length
			});
			return profile;
		} catch (cause) {
			if (cached && !force) {
				this.logger?.warn("hardware.detect_failed_cached");
				return cached;
			}
			this.logger?.warn("hardware.detect_failed");
			throw new AppErrorException(toAppError(cause, "errors.hardware.detectFailed"));
		}
	}
	isFresh(profile) {
		const capturedAt = new Date(profile.capturedAt).getTime();
		if (!Number.isFinite(capturedAt)) return false;
		const age = this.clock.now().getTime() - capturedAt;
		return age >= 0 && age <= this.maxAgeMs;
	}
};
