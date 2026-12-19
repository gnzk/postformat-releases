// src/main/tweaks/startupInspector.ts
var STARTUP_SCRIPT = [
	[
		"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
		"$ProgressPreference='SilentlyContinue'",
		"$ErrorActionPreference='Stop'"
	].join("; "),
	"$identifier=$env:PF_STARTUP_ID",
	"$isUser=($env:PF_STARTUP_SCOPE -eq \"user\")",
	"$root=if ($isUser) { \"HKCU:\" } else { \"HKLM:\" }",
	"if ($env:PF_STARTUP_SOURCE -eq \"registry-run\") {",
	"$runPath=$root+\"\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\"",
	"$runKey=Get-Item -LiteralPath $runPath -ErrorAction SilentlyContinue",
	"$exists=($null -ne $runKey) -and (@($runKey.GetValueNames()) -contains $identifier)",
	"$approvalPath=$root+\"\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\StartupApproved\\Run\"",
	"} else {",
	"$base=if ($isUser) { $env:APPDATA } else { $env:ProgramData }",
	"$folder=Join-Path $base \"Microsoft\\Windows\\Start Menu\\Programs\\Startup\"",
	"$exists=Test-Path -LiteralPath (Join-Path $folder $identifier) -PathType Leaf",
	"$approvalPath=$root+\"\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\StartupApproved\\StartupFolder\"",
	"}",
	"$enabled=$true",
	"$approvalHex=$null",
	"$valid=$true",
	"$approvalKey=Get-Item -LiteralPath $approvalPath -ErrorAction SilentlyContinue",
	"if ($null -ne $approvalKey) {",
	"$names=@($approvalKey.GetValueNames())",
	"if ($names -contains $identifier) {",
	"try {",
	"$kind=$approvalKey.GetValueKind($identifier).ToString()",
	"if ($kind -eq 'Binary') {",
	"$bytes=$approvalKey.GetValue($identifier,$null,[Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames)",
	"if ($bytes.Length -gt 0) {",
	"$approvalHex=-join ($bytes | ForEach-Object { $_.ToString(\"X2\") })",
	"$enabled=(($bytes[0] -band 1) -eq 0)",
	"} else { $enabled=$null; $valid=$false }",
	"} else { $enabled=$null; $valid=$false }",
	"} catch { $enabled=$null; $valid=$false }",
	"}",
	"}",
	"if (-not $valid) { $approvalHex=$null }",
	"[ordered]@{exists=$exists;enabled=$enabled;approval=$approvalHex}|ConvertTo-Json -Compress"
].join("; ");
var StartupPayloadSchema = zod.z.object({
	exists: zod.z.boolean(),
	enabled: zod.z.boolean().nullable().optional(),
	approval: zod.z.string().max(256).regex(/^(?:[0-9A-Fa-f]{2})*$/).nullable().optional()
}).strict();
function unsupported$1(reason) {
	return {
		kind: "unsupported",
		reason
	};
}
function safeJson$1(stdout) {
	const trimmed = stdout.trim();
	if (!trimmed) return null;
	try {
		return JSON.parse(trimmed);
	} catch {
		return null;
	}
}
var StartupStateInspector = class {
	executor;
	constructor(options) {
		this.executor = options.executor;
	}
	async inspect(operation) {
		try {
			const result = await this.runPowerShell(operation);
			if (!result) return unsupported$1("inspection-failed");
			const payload = StartupPayloadSchema.safeParse(safeJson$1(result.stdout));
			if (!payload.success) return unsupported$1("invalid-output");
			const approvalValue = typeof payload.data.approval === "string" && payload.data.approval.length > 0 ? payload.data.approval : void 0;
			return {
				kind: "startup-item",
				exists: payload.data.exists,
				...typeof payload.data.enabled === "boolean" ? { enabled: payload.data.enabled } : {},
				...approvalValue ? { approvalValue } : {}
			};
		} catch {
			return unsupported$1("inspection-failed");
		}
	}
	runPowerShell(operation) {
		const request = {
			executable: "powershell.exe",
			args: [
				"-NoProfile",
				"-NonInteractive",
				"-Command",
				STARTUP_SCRIPT
			],
			purpose: "tweak.state.startup-item",
			requiresElevation: false,
			timeoutMs: 3e4,
			sensitiveOutput: true,
			env: {
				PF_STARTUP_SOURCE: operation.source,
				PF_STARTUP_SCOPE: operation.scope,
				PF_STARTUP_ID: operation.identifier
			}
		};
		return this.executor.run(request).then((result) => result.exitCode === 0 && !result.timedOut ? result : null, () => null);
	}
};
