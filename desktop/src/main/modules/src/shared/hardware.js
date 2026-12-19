// src/shared/hardware.ts
/**
* PERFIL DE HARDWARE
* -----------------------------------------------------------------------------
* Somente informações técnicas. NÃO guardamos número de série, nome do PC,
* usuário, endereço MAC, IP local ou identificadores únicos de hardware.
* A detecção é feita por CIM/WMI/PowerShell, com sensores opcionais.
*/
var HardwareDetectionSourceSchema = zod.z.enum([
	"cim",
	"wmi",
	"powershell",
	"libre-hardware-monitor"
]);
var CpuInfoSchema = zod.z.object({
	name: zod.z.string().min(1).max(200),
	manufacturer: zod.z.string().min(1).max(100),
	physicalCores: zod.z.number().int().min(1).max(256),
	logicalThreads: zod.z.number().int().min(1).max(512),
	baseClockMhz: zod.z.number().int().min(100).max(1e4).optional(),
	maxClockMhz: zod.z.number().int().min(100).max(1e4).optional()
}).strict();
var GpuInfoSchema = zod.z.object({
	name: zod.z.string().min(1).max(200),
	vendor: GpuVendorSchema,
	dedicated: zod.z.boolean(),
	vramMb: zod.z.number().int().positive().max(1e6).optional(),
	driverVersion: zod.z.string().max(64).optional(),
	driverDate: zod.z.string().max(40).optional()
}).strict();
var RamTypeSchema = zod.z.enum([
	"ddr3",
	"ddr4",
	"ddr5",
	"lpddr4",
	"lpddr5",
	"unknown"
]);
var RamModuleInfoSchema = zod.z.object({
	capacityMb: zod.z.number().int().positive().max(1e6),
	speedMhz: zod.z.number().int().positive().max(2e4).optional(),
	manufacturer: zod.z.string().max(100).optional()
}).strict();
var MemoryInfoSchema = zod.z.object({
	totalMb: zod.z.number().int().positive().max(8e6),
	type: RamTypeSchema.prefault("unknown"),
	speedMhz: zod.z.number().int().positive().max(2e4).optional(),
	modules: zod.z.array(RamModuleInfoSchema).max(16).prefault([])
}).strict();
var MotherboardInfoSchema = zod.z.object({
	manufacturer: zod.z.string().max(120),
	product: zod.z.string().max(160),
	biosVersion: zod.z.string().max(80).optional()
}).strict();
var SystemDiskInfoSchema = zod.z.object({
	kind: DiskKindSchema,
	model: zod.z.string().max(200).optional(),
	sizeGb: zod.z.number().positive().max(1e5),
	volumeMount: zod.z.string().regex(/^[A-Za-z]:$/).optional()
}).strict();
var StorageVolumeInfoSchema = zod.z.object({
	mount: zod.z.string().regex(/^[A-Za-z]:$/),
	totalGb: zod.z.number().nonnegative().max(1e5),
	freeGb: zod.z.number().nonnegative().max(1e5),
	kind: DiskKindSchema
}).strict();
var MonitorInfoSchema = zod.z.object({
	name: zod.z.string().max(160).optional(),
	widthPx: zod.z.number().int().positive().max(1e5),
	heightPx: zod.z.number().int().positive().max(1e5),
	refreshHz: zod.z.number().positive().max(1e3),
	primary: zod.z.boolean()
}).strict();
var OsArchitectureSchema = zod.z.enum([
	"x64",
	"arm64",
	"x86"
]);
var OsInfoSchema = zod.z.object({
	version: WindowsVersionSchema,
	build: zod.z.number().int().positive(),
	ubr: zod.z.number().int().nonnegative().optional(),
	edition: WindowsEditionSchema,
	architecture: OsArchitectureSchema,
	displayVersion: zod.z.string().max(40).optional(),
	/** Locale do Windows, ex.: pt-BR, en-US, es-ES. */
	locale: zod.z.string().max(20).regex(/^[a-z]{2,3}-[A-Z]{2}$/).optional()
}).strict();
var HardwareCapabilitiesSchema = zod.z.object({
	hagsSupported: zod.z.boolean().nullable().prefault(null),
	batteryPresent: zod.z.boolean().prefault(false),
	/** null quando não foi possível determinar; nunca presumimos bateria. */
	onAcPower: zod.z.boolean().nullable().prefault(null),
	ethernetAdapters: zod.z.number().int().nonnegative().prefault(0),
	wifiAdapters: zod.z.number().int().nonnegative().prefault(0),
	multipleMonitors: zod.z.boolean().prefault(false),
	/** Apenas leitura/informação; o PostFormat nunca altera Secure Boot. */
	secureBootEnabled: zod.z.boolean().nullable().prefault(null)
}).strict();
var HardwareWarningSchema = zod.z.object({
	code: zod.z.string().min(2).max(80).regex(/^[a-z0-9][a-z0-9._-]*$/),
	messageKey: I18nKeySchema,
	params: zod.z.record(zod.z.string(), zod.z.union([
		zod.z.string().max(200),
		zod.z.number(),
		zod.z.boolean()
	])).prefault({})
}).strict();
var HardwareProfileSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	cpu: CpuInfoSchema,
	gpus: zod.z.array(GpuInfoSchema).min(1).max(4),
	memory: MemoryInfoSchema,
	motherboard: MotherboardInfoSchema,
	systemDisk: SystemDiskInfoSchema,
	volumes: zod.z.array(StorageVolumeInfoSchema).max(32).prefault([]),
	monitors: zod.z.array(MonitorInfoSchema).min(1).max(8),
	deviceType: DeviceTypeSchema,
	os: OsInfoSchema,
	capabilities: HardwareCapabilitiesSchema.prefault({}),
	sources: zod.z.array(HardwareDetectionSourceSchema).max(4).prefault([]),
	warnings: zod.z.array(HardwareWarningSchema).max(20).prefault([]),
	capturedAt: IsoDateTimeSchema
}).strict();
