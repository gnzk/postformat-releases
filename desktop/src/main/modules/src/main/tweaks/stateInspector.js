// src/main/tweaks/stateInspector.ts
var POWERSHELL_PREFIX = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"$ErrorActionPreference='Stop'"
].join("; ");
var REGISTRY_VALUE_SCRIPT = [
	POWERSHELL_PREFIX,
	"$path='Registry::'+$env:PF_REGISTRY_KEY",
	"$key=Get-Item -LiteralPath $path -ErrorAction SilentlyContinue",
	"if ($null -eq $key) { [ordered]@{keyExists=$false;valueExists=$false}|ConvertTo-Json -Compress; exit 0 }",
	"$name=$env:PF_REGISTRY_VALUE",
	"$out=[ordered]@{keyExists=$true;valueExists=$false}",
	"$names=@($key.GetValueNames())",
	"$out['valueExists']=$names -contains $name",
	"if ($out['valueExists']) {",
	"$kind=$key.GetValueKind($name).ToString()",
	"$raw=$key.GetValue($name,$null,[Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames)",
	"$out['kind']=$kind",
	"switch ($kind) { 'DWord' { $out['data']=[uint32]([int64]$raw -band 0xFFFFFFFF) } 'QWord' { $out['data']=[System.BitConverter]::ToUInt64([System.BitConverter]::GetBytes([int64]$raw),0).ToString() } 'Binary' { $out['data']=-join ($raw|ForEach-Object { $_.ToString('X2') }) } 'MultiString' { $out['data']=@($raw) } 'String' { $out['data']=[string]$raw } 'ExpandString' { $out['data']=[string]$raw } default { $out['unknownType']=$kind } }",
	"}",
	"$out|ConvertTo-Json -Compress"
].join("; ");
var REGISTRY_KEY_SCRIPT = [
	POWERSHELL_PREFIX,
	"$path='Registry::'+$env:PF_REGISTRY_KEY",
	"$key=Get-Item -LiteralPath $path -ErrorAction SilentlyContinue",
	"if ($null -eq $key) { [ordered]@{exists=$false;hasSubKeys=$false;valueCount=0}|ConvertTo-Json -Compress; exit 0 }",
	"$names=@($key.GetValueNames())",
	"$subs=@($key.GetSubKeyNames())",
	"$out=[ordered]@{exists=$true;hasSubKeys=($subs.Count -gt 0);valueCount=$names.Count}",
	"if ($names.Count -eq 1 -and $names[0] -eq '') {",
	"$kind=$key.GetValueKind('').ToString()",
	"$raw=$key.GetValue('',$null,[Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames)",
	"$out['defaultKind']=$kind",
	"switch ($kind) { 'DWord' { $out['defaultData']=[uint32]([int64]$raw -band 0xFFFFFFFF) } 'QWord' { $out['defaultData']=[System.BitConverter]::ToUInt64([System.BitConverter]::GetBytes([int64]$raw),0).ToString() } 'Binary' { $out['defaultData']=-join ($raw|ForEach-Object { $_.ToString('X2') }) } 'MultiString' { $out['defaultData']=@($raw) } 'String' { $out['defaultData']=[string]$raw } 'ExpandString' { $out['defaultData']=[string]$raw } default { $out['unknownType']=$kind } }",
	"} elseif ($names.Count -gt 0) { $out['unknownType']='multiple-values' }",
	"$out|ConvertTo-Json -Compress"
].join("; ");
var SERVICE_SCRIPT = [
	POWERSHELL_PREFIX,
	"$key='HKLM:\\SYSTEM\\CurrentControlSet\\Services\\'+$env:PF_SERVICE_NAME",
	"if (-not (Test-Path -LiteralPath $key)) { [ordered]@{exists=$false}|ConvertTo-Json -Compress; exit 0 }",
	"$start=(Get-ItemProperty -LiteralPath $key -Name Start -ErrorAction SilentlyContinue).Start",
	"$delayed=(Get-ItemProperty -LiteralPath $key -Name DelayedAutostart -ErrorAction SilentlyContinue).DelayedAutostart",
	"[ordered]@{exists=$true;start=$start;delayed=$delayed}|ConvertTo-Json -Compress"
].join("; ");
var TASK_SCRIPT = [
	POWERSHELL_PREFIX,
	"$task=Get-ScheduledTask -TaskPath $env:PF_TASK_PATH -TaskName $env:PF_TASK_NAME -ErrorAction SilentlyContinue",
	"if ($null -eq $task) { [ordered]@{exists=$false}|ConvertTo-Json -Compress; exit 0 }",
	"[ordered]@{exists=$true;state=[string]$task.State}|ConvertTo-Json -Compress"
].join("; ");
var HIBERNATE_SCRIPT = [
	POWERSHELL_PREFIX,
	"$key='HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Power'",
	"$enabled=(Get-ItemProperty -LiteralPath $key -Name HibernateEnabled -ErrorAction SilentlyContinue).HibernateEnabled",
	"if ($null -eq $enabled) { $enabled=(Get-ItemProperty -LiteralPath $key -Name HibernateEnabledDefault -ErrorAction SilentlyContinue).HibernateEnabledDefault }",
	"[ordered]@{enabled=$enabled}|ConvertTo-Json -Compress"
].join("; ");
var BULK_REGISTRY_VALUE_SCRIPT = [
	POWERSHELL_PREFIX,
	"$targets=@(($env:PF_REGISTRY_TARGETS|ConvertFrom-Json))",
	"$out=@()",
	"foreach ($target in $targets) {",
	"$path='Registry::'+[string]$target.key",
	"$key=Get-Item -LiteralPath $path -ErrorAction SilentlyContinue",
	"if ($null -eq $key) { $out += [ordered]@{keyExists=$false;valueExists=$false}; continue }",
	"$name=[string]$target.value",
	"$names=@($key.GetValueNames())",
	"$item=[ordered]@{keyExists=$true;valueExists=($names -contains $name)}",
	"if ($item['valueExists']) {",
	"$kind=$key.GetValueKind($name).ToString()",
	"$raw=$key.GetValue($name,$null,[Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames)",
	"$item['kind']=$kind",
	"switch ($kind) { 'DWord' { $item['data']=[uint32]([int64]$raw -band 0xFFFFFFFF) } 'QWord' { $item['data']=[System.BitConverter]::ToUInt64([System.BitConverter]::GetBytes([int64]$raw),0).ToString() } 'Binary' { $item['data']=-join ($raw|ForEach-Object { $_.ToString('X2') }) } 'MultiString' { $item['data']=@($raw) } 'String' { $item['data']=[string]$raw } 'ExpandString' { $item['data']=[string]$raw } default { $item['unknownType']=$kind } }",
	"}",
	"$out += $item",
	"}",
	"$out|ConvertTo-Json -Compress -Depth 6"
].join("; ");
var BULK_SERVICE_SCRIPT = [
	POWERSHELL_PREFIX,
	"$names=@(($env:PF_SERVICE_NAMES|ConvertFrom-Json))",
	"$out=@()",
	"foreach ($name in $names) {",
	"$key='HKLM:\\SYSTEM\\CurrentControlSet\\Services\\'+[string]$name",
	"if (-not (Test-Path -LiteralPath $key)) { $out += [ordered]@{exists=$false}; continue }",
	"$start=(Get-ItemProperty -LiteralPath $key -Name Start -ErrorAction SilentlyContinue).Start",
	"$delayed=(Get-ItemProperty -LiteralPath $key -Name DelayedAutostart -ErrorAction SilentlyContinue).DelayedAutostart",
	"$out += [ordered]@{exists=$true;start=$start;delayed=$delayed}",
	"}",
	"$out|ConvertTo-Json -Compress -Depth 4"
].join("; ");
var BULK_TASK_SCRIPT = [
	POWERSHELL_PREFIX,
	"$targets=@(($env:PF_TASK_TARGETS|ConvertFrom-Json))",
	"$out=@()",
	"foreach ($target in $targets) {",
	"$task=Get-ScheduledTask -TaskPath ([string]$target.path) -TaskName ([string]$target.name) -ErrorAction SilentlyContinue",
	"if ($null -eq $task) { $out += [ordered]@{exists=$false}; continue }",
	"$out += [ordered]@{exists=$true;state=[string]$task.State}",
	"}",
	"$out|ConvertTo-Json -Compress -Depth 4"
].join("; ");
function unsupported(reason) {
	return {
		kind: "unsupported",
		reason
	};
}
function isNetworkOperation(operation) {
	switch (operation.kind) {
		case "netAdapterProperty":
		case "tcpInterfaceSetting":
		case "netAdapterPowerManagement":
		case "dnsServers": return true;
		default: return false;
	}
}
function mapRegistryValue(kind, data) {
	if (typeof kind !== "string") return null;
	let candidate;
	switch (kind) {
		case "String":
			candidate = {
				type: "REG_SZ",
				data
			};
			break;
		case "ExpandString":
			candidate = {
				type: "REG_EXPAND_SZ",
				data
			};
			break;
		case "DWord":
			candidate = {
				type: "REG_DWORD",
				data
			};
			break;
		case "QWord":
			candidate = {
				type: "REG_QWORD",
				data
			};
			break;
		case "Binary":
			candidate = {
				type: "REG_BINARY",
				data
			};
			break;
		case "MultiString":
			candidate = {
				type: "REG_MULTI_SZ",
				data
			};
			break;
		default: return null;
	}
	const parsed = RegistryValueSchema.safeParse(candidate);
	return parsed.success ? parsed.data : null;
}
function safeJson(stdout) {
	const trimmed = stdout.trim();
	if (!trimmed) return null;
	try {
		return JSON.parse(trimmed);
	} catch {
		return null;
	}
}
function splitTaskPath(taskPath) {
	const lastSeparator = taskPath.lastIndexOf("\\");
	return {
		folder: taskPath.slice(0, lastSeparator + 1),
		name: taskPath.slice(lastSeparator + 1)
	};
}
function parseHexValues(stdout) {
	const values = [];
	for (const match of stdout.matchAll(/0x([0-9a-fA-F]{1,8})\b/g)) {
		const value = Number.parseInt(match[1] ?? "", 16);
		if (Number.isSafeInteger(value) && value >= 0 && value <= 4294967295) values.push(value);
	}
	return values;
}
var STATE_CACHE_TTL_MS = 3e4;
var TARGET_CHUNK_BYTES = 3800;
function operationCacheKey(operation) {
	return JSON.stringify(operation);
}
function jsonArray(value) {
	if (Array.isArray(value)) return value;
	if (value === null || value === void 0) return [];
	return [value];
}
function chunkByJsonSize(items, serialize, maxBytes = TARGET_CHUNK_BYTES) {
	const chunks = [];
	let current = [];
	let currentBytes = 2;
	for (const item of items) {
		const itemBytes = Buffer.byteLength(serialize(item), "utf8") + 1;
		if (current.length > 0 && currentBytes + itemBytes > maxBytes) {
			chunks.push(current);
			current = [];
			currentBytes = 2;
		}
		current.push(item);
		currentBytes += itemBytes;
	}
	if (current.length > 0) chunks.push(current);
	return chunks;
}
async function runLimited(tasks, limit) {
	let next = 0;
	async function worker() {
		while (next < tasks.length) {
			const index = next;
			next += 1;
			try {
				await tasks[index]?.();
			} catch {}
		}
	}
	await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, () => worker()));
}
function registryValueStateFromPayload(payload) {
	if (!payload || typeof payload.keyExists !== "boolean" || typeof payload.valueExists !== "boolean") return null;
	if (!payload.valueExists) return {
		kind: "registry-value",
		keyExists: payload.keyExists,
		valueExists: false
	};
	if (typeof payload.unknownType === "string") return {
		kind: "registry-value",
		keyExists: true,
		valueExists: true,
		unknownValueType: payload.unknownType.slice(0, 40)
	};
	const value = mapRegistryValue(payload.kind, payload.data);
	if (!value) return null;
	return {
		kind: "registry-value",
		keyExists: true,
		valueExists: true,
		value
	};
}
function serviceStateFromPayload(payload) {
	if (!payload || typeof payload.exists !== "boolean") return null;
	if (!payload.exists) return {
		kind: "service",
		exists: false
	};
	const start = typeof payload.start === "number" ? payload.start : null;
	const delayed = payload.delayed === 1;
	const startType = start === 2 ? delayed ? "delayed-auto" : "auto" : start === 3 ? "demand" : start === 4 ? "disabled" : void 0;
	return {
		kind: "service",
		exists: true,
		...startType ? { startType } : {},
		...start !== null && start >= 0 && start <= 10 ? { rawStart: start } : {}
	};
}
function taskStateFromPayload(payload) {
	if (!payload || typeof payload.exists !== "boolean") return null;
	if (!payload.exists) return {
		kind: "scheduled-task",
		exists: false
	};
	const rawState = typeof payload.state === "string" ? payload.state.toLowerCase() : "";
	return {
		kind: "scheduled-task",
		exists: true,
		state: rawState === "disabled" ? "disabled" : rawState === "ready" || rawState === "running" || rawState === "queued" ? "enabled" : "unknown"
	};
}
var WindowsStateInspector = class {
	executor;
	cache = /* @__PURE__ */ new Map();
	network;
	startup;
	constructor(options) {
		this.executor = options.executor;
		this.network = new NetworkStateInspector({ executor: options.executor });
		this.startup = new StartupStateInspector({ executor: options.executor });
	}
	clear() {
		this.cache.clear();
		this.network.clear();
	}
	/**
	* Consulta vários alvos em poucos processos. É best-effort: o que não puder
	* ser aquecido cai na inspeção individual normal.
	*/
	async prime(operations) {
		const pending = /* @__PURE__ */ new Map();
		const now = Date.now();
		for (const operation of operations) {
			const key = operationCacheKey(operation);
			const cached = this.cache.get(key);
			if (cached && cached.expiresAt > now) continue;
			pending.set(key, operation);
		}
		if (pending.size === 0) return;
		const registryValues = [];
		const services = [];
		const tasks = [];
		const networkOperations = [];
		for (const operation of pending.values()) if (operation.kind === "registrySet" || operation.kind === "registryDelete") registryValues.push(operation);
		else if (operation.kind === "serviceStartType") services.push(operation);
		else if (operation.kind === "scheduledTaskState") tasks.push(operation);
		else if (isNetworkOperation(operation)) networkOperations.push(operation);
		await Promise.allSettled([
			this.primeRegistryValues(registryValues),
			this.primeServices(services),
			this.primeTasks(tasks),
			this.network.prime(networkOperations)
		]);
		await runLimited([...pending.values()].filter((operation) => {
			const cached = this.cache.get(operationCacheKey(operation));
			return !cached || cached.expiresAt <= Date.now();
		}).map((operation) => async () => {
			const state = await this.inspectUncached(operation);
			this.cacheState(operation, state);
		}), 4);
	}
	async inspect(operation) {
		const key = operationCacheKey(operation);
		const cached = this.cache.get(key);
		if (cached && cached.expiresAt > Date.now()) return cached.state;
		if (cached) this.cache.delete(key);
		return this.inspectUncached(operation);
	}
	async inspectUncached(operation) {
		if (!isOperationSupported(operation)) return unsupported("operation-unsupported");
		try {
			switch (operation.kind) {
				case "registrySet":
				case "registryDelete": return await this.inspectRegistryValue(operation);
				case "registryDeleteKey": return await this.inspectRegistryKey(operation);
				case "serviceStartType": return await this.inspectService(operation);
				case "scheduledTaskState": return await this.inspectTask(operation);
				case "powercfgSetting": return await this.inspectPowercfgSetting(operation);
				case "powercfgScheme": return await this.inspectPowerScheme();
				case "powercfgHibernate": return await this.inspectHibernate();
				case "netAdapterProperty":
				case "tcpInterfaceSetting":
				case "netAdapterPowerManagement":
				case "dnsServers": return await this.network.inspect(operation);
				case "startupItemState": return await this.startup.inspect(operation);
				case "appxRemove":
				case "fileCleanup": return unsupported("operation-unsupported");
				default: return unsupported("operation-unsupported");
			}
		} catch {
			return unsupported("inspection-failed");
		}
	}
	cacheState(operation, state) {
		this.cache.set(operationCacheKey(operation), {
			state,
			expiresAt: Date.now() + STATE_CACHE_TTL_MS
		});
	}
	async primeRegistryValues(operations) {
		const items = operations.flatMap((operation) => operation.kind === "registrySet" || operation.kind === "registryDelete" ? [{
			operation,
			target: {
				key: `${FULL_REGISTRY_HIVES[operation.hive]}\\${operation.key}`,
				value: operation.valueName
			}
		}] : []);
		for (const chunk of chunkByJsonSize(items, (item) => JSON.stringify(item.target))) {
			const result = await this.runPowerShell(BULK_REGISTRY_VALUE_SCRIPT, "tweak.state.registry-values", { PF_REGISTRY_TARGETS: JSON.stringify(chunk.map((item) => item.target)) });
			if (!result) continue;
			const payloads = jsonArray(safeJson(result.stdout));
			if (payloads.length !== chunk.length) continue;
			for (const [index, item] of chunk.entries()) {
				const state = registryValueStateFromPayload(payloads[index]);
				if (state) this.cacheState(item.operation, state);
			}
		}
	}
	async primeServices(operations) {
		const items = operations.flatMap((operation) => operation.kind === "serviceStartType" ? [{
			operation,
			target: operation.serviceName
		}] : []);
		for (const chunk of chunkByJsonSize(items, (item) => JSON.stringify(item.target))) {
			const result = await this.runPowerShell(BULK_SERVICE_SCRIPT, "tweak.state.services", { PF_SERVICE_NAMES: JSON.stringify(chunk.map((item) => item.target)) });
			if (!result) continue;
			const payloads = jsonArray(safeJson(result.stdout));
			if (payloads.length !== chunk.length) continue;
			for (const [index, item] of chunk.entries()) {
				const state = serviceStateFromPayload(payloads[index]);
				if (state) this.cacheState(item.operation, state);
			}
		}
	}
	async primeTasks(operations) {
		const items = operations.flatMap((operation) => {
			if (operation.kind !== "scheduledTaskState") return [];
			const { folder, name } = splitTaskPath(operation.taskPath);
			return [{
				operation,
				target: {
					path: folder,
					name
				}
			}];
		});
		for (const chunk of chunkByJsonSize(items, (item) => JSON.stringify(item.target))) {
			const result = await this.runPowerShell(BULK_TASK_SCRIPT, "tweak.state.tasks", { PF_TASK_TARGETS: JSON.stringify(chunk.map((item) => item.target)) });
			if (!result) continue;
			const payloads = jsonArray(safeJson(result.stdout));
			if (payloads.length !== chunk.length) continue;
			for (const [index, item] of chunk.entries()) {
				const state = taskStateFromPayload(payloads[index]);
				if (state) this.cacheState(item.operation, state);
			}
		}
	}
	async runPowerShell(script, purpose, env) {
		return this.runSafely({
			executable: "powershell.exe",
			args: [
				"-NoProfile",
				"-NonInteractive",
				"-Command",
				script
			],
			purpose,
			requiresElevation: false,
			timeoutMs: 3e4,
			sensitiveOutput: true,
			env
		});
	}
	async runSafely(request) {
		try {
			const result = await this.executor.run(request);
			if (result.exitCode !== 0 || result.timedOut) return null;
			return result;
		} catch {
			return null;
		}
	}
	async inspectRegistryValue(operation) {
		const result = await this.runPowerShell(REGISTRY_VALUE_SCRIPT, "tweak.state.registry-value", {
			PF_REGISTRY_KEY: `${FULL_REGISTRY_HIVES[operation.hive]}\\${operation.key}`,
			PF_REGISTRY_VALUE: operation.valueName
		});
		if (!result) return unsupported("inspection-failed");
		return registryValueStateFromPayload(safeJson(result.stdout)) ?? unsupported("invalid-output");
	}
	async inspectRegistryKey(operation) {
		const result = await this.runPowerShell(REGISTRY_KEY_SCRIPT, "tweak.state.registry-key", { PF_REGISTRY_KEY: `${FULL_REGISTRY_HIVES[operation.hive]}\\${operation.key}` });
		if (!result) return unsupported("inspection-failed");
		const payload = safeJson(result.stdout);
		if (!payload || typeof payload.exists !== "boolean" || typeof payload.hasSubKeys !== "boolean" || typeof payload.valueCount !== "number" || !Number.isInteger(payload.valueCount) || payload.valueCount < 0) return unsupported("invalid-output");
		if (!payload.exists) return {
			kind: "registry-key",
			exists: false,
			hasSubKeys: false,
			valueCount: 0
		};
		if (typeof payload.unknownType === "string") return {
			kind: "registry-key",
			exists: true,
			hasSubKeys: payload.hasSubKeys,
			valueCount: payload.valueCount,
			unknownValueType: payload.unknownType.slice(0, 40)
		};
		const defaultValue = payload.valueCount === 1 ? mapRegistryValue(payload.defaultKind, payload.defaultData) : null;
		return {
			kind: "registry-key",
			exists: true,
			hasSubKeys: payload.hasSubKeys,
			valueCount: payload.valueCount,
			...defaultValue ? { defaultValue } : {}
		};
	}
	async inspectService(operation) {
		const result = await this.runPowerShell(SERVICE_SCRIPT, "tweak.state.service", { PF_SERVICE_NAME: operation.serviceName });
		if (!result) return unsupported("inspection-failed");
		return serviceStateFromPayload(safeJson(result.stdout)) ?? unsupported("invalid-output");
	}
	async inspectTask(operation) {
		const { folder, name } = splitTaskPath(operation.taskPath);
		const result = await this.runPowerShell(TASK_SCRIPT, "tweak.state.scheduled-task", {
			PF_TASK_PATH: folder,
			PF_TASK_NAME: name
		});
		if (!result) return unsupported("inspection-failed");
		return taskStateFromPayload(safeJson(result.stdout)) ?? unsupported("invalid-output");
	}
	async inspectPowercfgSetting(operation) {
		const result = await this.runSafely({
			executable: "powercfg.exe",
			args: [
				"/query",
				"SCHEME_CURRENT",
				operation.subgroupGuid,
				operation.settingGuid
			],
			purpose: "tweak.state.powercfg-setting",
			requiresElevation: false,
			timeoutMs: 3e4,
			sensitiveOutput: true,
			env: {}
		});
		if (!result) return unsupported("inspection-failed");
		const values = parseHexValues(result.stdout);
		const valueAc = values.at(-2);
		const valueDc = values.at(-1);
		if (valueAc === void 0 || valueDc === void 0) return unsupported("invalid-output");
		return {
			kind: "powercfg-setting",
			exists: true,
			valueAc,
			valueDc
		};
	}
	async inspectPowerScheme() {
		const result = await this.runSafely({
			executable: "powercfg.exe",
			args: ["/getactivescheme"],
			purpose: "tweak.state.powercfg-scheme",
			requiresElevation: false,
			timeoutMs: 2e4,
			sensitiveOutput: true,
			env: {}
		});
		if (!result) return unsupported("inspection-failed");
		const guid = result.stdout.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i)?.[0];
		if (!guid) return unsupported("invalid-output");
		return {
			kind: "powercfg-scheme",
			schemeGuid: guid.toLowerCase()
		};
	}
	async inspectHibernate() {
		const result = await this.runPowerShell(HIBERNATE_SCRIPT, "tweak.state.hibernate", {});
		if (!result) return unsupported("inspection-failed");
		const payload = safeJson(result.stdout);
		if (!payload || typeof payload !== "object") return unsupported("invalid-output");
		if (payload.enabled === 0 || payload.enabled === 1) return {
			kind: "hibernate",
			enabled: payload.enabled === 1
		};
		return { kind: "hibernate" };
	}
};
