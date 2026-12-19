// src/main/catalog/validator.ts
function issue$1(severity, path, message) {
	return {
		severity,
		path: path.slice(0, 300) || "catalog",
		message: message.slice(0, 500)
	};
}
function zodPath(path) {
	return path.length > 0 ? path.map((part) => String(part)).join(".") : "catalog";
}
function extractCatalogVersion(raw) {
	if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return void 0;
	const value = raw.catalogVersion;
	return typeof value === "string" && SemverSchema.safeParse(value).success ? value : void 0;
}
function normalizeRegistryKey(value) {
	return value.trim().replace(/\//g, "\\").replace(/\\+/g, "\\").replace(/^\\+|\\+$/g, "").toLowerCase();
}
function selectorKey$1(selector) {
	return selector.mode === "interface-guid" ? `guid:${selector.interfaceGuid.toLowerCase()}` : `active:${[...selector.kinds].sort().join(",")}`;
}
function describeTarget(operation) {
	switch (operation.kind) {
		case "registrySet":
		case "registryDelete": return {
			key: `registry:${operation.hive}:${normalizeRegistryKey(operation.key)}:${operation.valueName.toLowerCase()}`,
			fingerprint: operation.kind === "registrySet" ? `set:${JSON.stringify(operation.value)}` : "delete"
		};
		case "registryDeleteKey": return {
			key: `registry-key:${operation.hive}:${normalizeRegistryKey(operation.key)}`,
			fingerprint: "delete-key"
		};
		case "serviceStartType": return {
			key: `service:${operation.serviceName.toLowerCase()}`,
			fingerprint: `start:${operation.startType}`
		};
		case "scheduledTaskState": return {
			key: `task:${operation.taskPath.toLowerCase()}`,
			fingerprint: `state:${operation.state}`
		};
		case "powercfgSetting": return {
			key: `powercfg:${operation.subgroupGuid.toLowerCase()}:${operation.settingGuid.toLowerCase()}`,
			fingerprint: `ac:${operation.valueAc},dc:${operation.valueDc}`
		};
		case "powercfgScheme": return {
			key: "powercfg-scheme",
			fingerprint: `scheme:${resolvePowerSchemeGuid(operation.scheme)}`
		};
		case "powercfgHibernate": return {
			key: "hibernate",
			fingerprint: `enabled:${operation.enabled}`
		};
		case "appxRemove": return {
			key: `appx:${operation.packageName.toLowerCase()}`,
			fingerprint: `remove:${operation.removeProvisioned}`
		};
		case "netAdapterProperty": return {
			key: `net-adapter:${selectorKey$1(operation.selector)}:${operation.registryKeyword.toLowerCase()}`,
			fingerprint: `value:${operation.value}`
		};
		case "tcpInterfaceSetting": return {
			key: `tcp:${selectorKey$1(operation.selector)}`,
			fingerprint: `nagle:${operation.nagleEnabled}`
		};
		case "netAdapterPowerManagement": return {
			key: `net-power:${selectorKey$1(operation.selector)}`,
			fingerprint: `saving:${operation.powerSavingEnabled}`
		};
		case "dnsServers": return {
			key: `dns:${selectorKey$1(operation.selector)}`,
			fingerprint: `servers:${operation.servers.join(",")}`
		};
		case "fileCleanup": return {
			key: `cleanup:${[...operation.targets].sort().join(",")}`,
			fingerprint: `age:${operation.olderThanDays}`
		};
		case "startupItemState": return {
			key: `startup:${operation.source}:${operation.scope}:${operation.identifier.toLowerCase()}`,
			fingerprint: `enabled:${operation.enabled}`
		};
		default: return operation;
	}
}
function hasEnglish(definition) {
	return Boolean(definition.name.en && definition.summary.en && definition.description.whatItDoes.en && definition.description.gains.en && definition.description.loses.en);
}
function duplicates(values) {
	const seen = /* @__PURE__ */ new Set();
	const repeated = /* @__PURE__ */ new Set();
	for (const value of values) {
		if (seen.has(value)) repeated.add(value);
		seen.add(value);
	}
	return [...repeated];
}
function validateTweak(definition, index, options) {
	const issues = [];
	const base = `tweaks.${index}`;
	if (!hasEnglish(definition)) issues.push(issue$1("warning", base, "Tradução em inglês incompleta."));
	if (definition.category === "interface" && definition.recommendedFor.length > 0) issues.push(issue$1("warning", `${base}.recommendedFor`, "Ajustes de interface são subjetivos e não devem ser recomendados automaticamente."));
	const duplicateTags = duplicates(definition.tags);
	if (duplicateTags.length > 0) issues.push(issue$1("warning", `${base}.tags`, `Tags repetidas: ${duplicateTags.join(", ")}.`));
	const duplicateProfiles = duplicates(definition.recommendedFor);
	if (duplicateProfiles.length > 0) issues.push(issue$1("warning", `${base}.recommendedFor`, `Perfis repetidos: ${duplicateProfiles.join(", ")}.`));
	const compatibility = definition.compatibility;
	if (compatibility.minBuild !== void 0 && compatibility.maxBuild !== void 0 && compatibility.minBuild > compatibility.maxBuild) issues.push(issue$1("error", `${base}.compatibility`, "minBuild não pode ser maior que maxBuild."));
	const arrayFields = [
		["windowsVersions", compatibility.windowsVersions],
		["editions", compatibility.editions],
		["deviceTypes", compatibility.deviceTypes],
		["diskTypes", compatibility.diskTypes],
		["gpuVendors", compatibility.gpuVendors],
		["requirements", compatibility.requirements]
	];
	for (const [field, values] of arrayFields) {
		const repeated = duplicates([...values]);
		if (repeated.length > 0) issues.push(issue$1("warning", `${base}.compatibility.${field}`, `Valores repetidos: ${repeated.join(", ")}.`));
	}
	let anyElevatedOperation = false;
	let supportedOperations = 0;
	const localTargets = /* @__PURE__ */ new Map();
	for (const [operationIndex, operation] of definition.operations.entries()) {
		const operationPath = `${base}.operations.${operationIndex}`;
		const security = validateOperationSecurity(operation);
		if (!security.allowed) issues.push(issue$1("error", operationPath, `Operação recusada pela central de segurança (${security.messageKey}).`));
		if (!planOperation(operation).ok) {
			if (options.requireSupportedOperations) issues.push(issue$1("error", operationPath, `Operação ainda não executável: ${operation.kind}.`));
		} else {
			supportedOperations += 1;
			if (operationRequiresElevation(operation)) anyElevatedOperation = true;
		}
		const target = describeTarget(operation);
		if (target) {
			const previous = localTargets.get(target.key);
			if (previous !== void 0) {
				if (previous === target.fingerprint) issues.push(issue$1("warning", operationPath, "Operação duplicada para o mesmo alvo."));
				else issues.push(issue$1("error", operationPath, "Operações conflitantes para o mesmo alvo dentro do tweak."));
			} else localTargets.set(target.key, target.fingerprint);
		}
	}
	if (supportedOperations > 0 && definition.requiresElevation !== anyElevatedOperation) issues.push(issue$1("error", `${base}.requiresElevation`, "requiresElevation não corresponde ao plano real das operações."));
	return issues;
}
function validateCrossTweaks(tweaks) {
	const issues = [];
	const targets = /* @__PURE__ */ new Map();
	const definitionsById = new Map(tweaks.map((definition) => [definition.id, definition]));
	for (const definition of tweaks) for (const operation of definition.operations) {
		const target = describeTarget(operation);
		if (!target) continue;
		const fingerprints = targets.get(target.key) ?? /* @__PURE__ */ new Map();
		const owners = fingerprints.get(target.fingerprint) ?? /* @__PURE__ */ new Set();
		owners.add(definition.id);
		fingerprints.set(target.fingerprint, owners);
		targets.set(target.key, fingerprints);
	}
	for (const [key, fingerprints] of targets) {
		const ownerSets = [...fingerprints.values()];
		const allOwners = new Set(ownerSets.flatMap((owners) => [...owners]));
		if (allOwners.size < 2) continue;
		const ownerDefinitions = [...allOwners].map((id) => definitionsById.get(id)).filter((definition) => definition !== void 0);
		const alternativeGroups = new Set(ownerDefinitions.map((definition) => definition.alternativesGroup).filter((group) => group !== void 0));
		if (alternativeGroups.size === 1 && ownerDefinitions.length === allOwners.size && ownerDefinitions.every((definition) => definition.alternativesGroup === [...alternativeGroups][0])) continue;
		if (fingerprints.size > 1) issues.push(issue$1("warning", "tweaks", `Tweaks diferentes definem estados conflitantes para o mesmo alvo (${key}).`));
		else issues.push(issue$1("warning", "tweaks", `Tweaks diferentes definem o mesmo estado para o mesmo alvo (${key}).`));
	}
	return issues;
}
/**
* Validação usada tanto no catálogo embutido quanto, futuramente, no catálogo
* remoto antes da publicação. Erros invalidam; avisos ficam visíveis.
*/
function validateCatalogPayload(raw, options = {}) {
	const checkedAt = (options.clock ?? { now: () => /* @__PURE__ */ new Date() }).now().toISOString();
	const parsed = CatalogPayloadSchema.safeParse(raw);
	if (!parsed.success) return CatalogValidationResultSchema.parse({
		valid: false,
		...extractCatalogVersion(raw) ? { catalogVersion: extractCatalogVersion(raw) } : {},
		checkedAt,
		issues: parsed.error.issues.map((entry) => issue$1("error", zodPath(entry.path), entry.message))
	});
	const catalog = parsed.data;
	const issues = [];
	const requireSupportedOperations = options.requireSupportedOperations !== false;
	for (const [index, tweak] of catalog.tweaks.entries()) issues.push(...validateTweak(tweak, index, { requireSupportedOperations }));
	issues.push(...validateCrossTweaks(catalog.tweaks));
	const activeIds = new Set(catalog.tweaks.map((tweak) => tweak.id));
	const killedIds = new Set(catalog.killedTweaks.map((entry) => entry.tweakId));
	for (const [index, killed] of catalog.killedTweaks.entries()) {
		if (activeIds.has(killed.tweakId)) issues.push(issue$1("error", `killedTweaks.${index}`, "Um tweak ativo não pode estar simultaneamente na lista de kill switch."));
		if (killed.replacementTweakId && !activeIds.has(killed.replacementTweakId) && !killedIds.has(killed.replacementTweakId)) issues.push(issue$1("warning", `killedTweaks.${index}.replacementTweakId`, "Tweak substituto não existe no catálogo."));
	}
	return CatalogValidationResultSchema.parse({
		valid: !issues.some((entry) => entry.severity === "error"),
		catalogVersion: catalog.catalogVersion,
		checkedAt,
		issues
	});
}
/** Para inicialização e importação: retorna o payload só se não houver erro. */
function assertValidCatalogPayload(raw, options = {}) {
	const result = validateCatalogPayload(raw, options);
	if (!result.valid) {
		const errorCount = result.issues.filter((entry) => entry.severity === "error").length;
		throw new AppErrorException(createAppError({
			code: "VALIDATION",
			messageKey: "errors.catalog.invalid",
			params: { errors: errorCount },
			retryable: false
		}));
	}
	return CatalogPayloadSchema.parse(raw);
}
