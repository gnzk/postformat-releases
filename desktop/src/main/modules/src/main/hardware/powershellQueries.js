// src/main/hardware/powershellQueries.ts
/**
* Consultas PowerShell fixas de hardware.
*
* Regras:
* - nenhuma entrada do usuário/renderer entra nos scripts;
* - nada é escrito; somente CIM, registro e APIs de leitura;
* - não coletamos serial, UUID, hostname, MAC, IP, nomes de usuário ou caminhos;
* - comandos ficam em uma linha porque o executor não aceita CR/LF.
*/
function oneLine(parts) {
	const script = parts.join("; ");
	if (script.includes("\n") || script.includes("\r")) throw new Error("Script de hardware não pode conter quebra de linha.");
	if (script.length >= 8e3) throw new Error("Script de hardware excede o limite seguro de argumento.");
	return script;
}
var POWERSHELL_PREFIX$3 = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"$ErrorActionPreference=\"SilentlyContinue\""
];
var HARDWARE_SYSTEM_SCRIPT = oneLine([
	...POWERSHELL_PREFIX$3,
	"$cpuList=@(Get-CimInstance -ClassName Win32_Processor)",
	"$cpu=$cpuList|Select-Object -First 1",
	"$cores=($cpuList|Measure-Object -Property NumberOfCores -Sum).Sum",
	"$threads=($cpuList|Measure-Object -Property NumberOfLogicalProcessors -Sum).Sum",
	"$os=Get-CimInstance -ClassName Win32_OperatingSystem",
	"$cv=Get-ItemProperty -LiteralPath \"HKLM:\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\"",
	"$memory=@(Get-CimInstance -ClassName Win32_PhysicalMemory)",
	"$system=Get-CimInstance -ClassName Win32_ComputerSystem",
	"$board=Get-CimInstance -ClassName Win32_BaseBoard",
	"$bios=Get-CimInstance -ClassName Win32_BIOS",
	"$gpus=@(Get-CimInstance -ClassName Win32_VideoController)",
	"$batteryOk=$true",
	"try { $batteries=@(Get-CimInstance -ClassName Win32_Battery -ErrorAction Stop) } catch { $batteryOk=$false; $batteries=@() }",
	"$enclosures=@(Get-CimInstance -ClassName Win32_SystemEnclosure)",
	"$nics=@(Get-CimInstance -ClassName Win32_NetworkAdapter|Where-Object { $_.PhysicalAdapter -and $_.NetConnectionID })",
	"$secure=Get-ItemProperty -LiteralPath \"HKLM:\\SYSTEM\\CurrentControlSet\\Control\\SecureBoot\\State\"",
	"$graphics=Get-ItemProperty -LiteralPath \"HKLM:\\SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers\"",
	"$logical=@(Get-CimInstance -ClassName Win32_LogicalDisk|Where-Object { $_.DeviceID -eq $env:SystemDrive })|Select-Object -First 1",
	"$modules=@($memory|ForEach-Object { [ordered]@{capacityMb=[int64][math]::Round($_.Capacity/1MB);speed=[int]$_.Speed;type=[int]$_.SMBIOSMemoryType;manufacturer=[string]$_.Manufacturer} })",
	"$gpuOut=@($gpus|ForEach-Object { [ordered]@{name=[string]$_.Name;vendor=[string]$_.AdapterCompatibility;driverVersion=[string]$_.DriverVersion;driverDate=$(if ($null -ne $_.DriverDate) { $_.DriverDate.ToString(\"yyyy-MM-dd\") } else { \"\" });vram=[int64]$_.AdapterRAM;width=[int]$_.CurrentHorizontalResolution;height=[int]$_.CurrentVerticalResolution;refresh=[int]$_.CurrentRefreshRate} })",
	"$batteryStatuses=@($batteries|ForEach-Object { [int]$_.BatteryStatus })",
	"$ethernetCount=@($nics|Where-Object { $_.AdapterTypeID -eq 0 -or $_.AdapterTypeID -eq 5 }).Count",
	"$wifiCount=@($nics|Where-Object { $_.AdapterTypeID -eq 9 }).Count",
	"$chassisTypes=@($enclosures|ForEach-Object { @($_.ChassisTypes) })",
	"$systemSizeGb=0",
	"$systemFreeGb=0",
	"if ($null -ne $logical) { $systemSizeGb=[math]::Round($logical.Size/1GB,1); $systemFreeGb=[math]::Round($logical.FreeSpace/1GB,1) }",
	"$out=[ordered]@{}",
	"$out[\"cpu\"]=[ordered]@{name=[string]$cpu.Name;manufacturer=[string]$cpu.Manufacturer;cores=[int]$cores;threads=[int]$threads;maxClock=[int]$cpu.MaxClockSpeed}",
	"$out[\"os\"]=[ordered]@{caption=[string]$os.Caption;build=[int]$os.BuildNumber;version=[string]$os.Version;arch=[string]$env:PROCESSOR_ARCHITECTURE;editionId=[string]$cv.EditionID;productName=[string]$cv.ProductName;displayVersion=[string]$cv.DisplayVersion;ubr=[int]$cv.UBR;locale=(Get-Culture).Name}",
	"$out[\"motherboard\"]=[ordered]@{manufacturer=[string]$board.Manufacturer;product=[string]$board.Product;bios=[string]$bios.SMBIOSBIOSVersion}",
	"$out[\"memory\"]=[ordered]@{totalBytes=[int64]$system.TotalPhysicalMemory;visibleKb=[int64]$os.TotalVisibleMemorySize;freeKb=[int64]$os.FreePhysicalMemory;modules=$modules}",
	"$out[\"gpus\"]=$gpuOut",
	"$out[\"battery\"]=[ordered]@{ok=$batteryOk;count=$batteries.Count;statuses=$batteryStatuses}",
	"$out[\"systemType\"]=[int]$system.PCSystemType",
	"$out[\"chassisTypes\"]=$chassisTypes",
	"$out[\"network\"]=[ordered]@{ethernet=[int]$ethernetCount;wifi=[int]$wifiCount}",
	"$out[\"secureBoot\"]=$secure.UEFISecureBootEnabled",
	"$out[\"hags\"]=$graphics.HwSchMode",
	"$out[\"systemDrive\"]=[ordered]@{mount=[string]$env:SystemDrive;sizeGb=$systemSizeGb;freeGb=$systemFreeGb}",
	"$out|ConvertTo-Json -Compress -Depth 6"
]);
var HARDWARE_STORAGE_SCRIPT = oneLine([
	...POWERSHELL_PREFIX$3,
	"$drive=$env:SystemDrive.Substring(0,1)",
	"$partition=Get-Partition -DriveLetter $drive",
	"$disk=Get-Disk -Number $partition.DiskNumber",
	"$physical=Get-PhysicalDisk -DeviceNumber $partition.DiskNumber",
	"$systemKind=\"unknown\"",
	"if ($physical.BusType -eq \"NVMe\") { $systemKind=\"nvme\" } elseif ($physical.MediaType -eq \"SSD\") { $systemKind=\"ssd\" } elseif ($physical.MediaType -eq \"HDD\") { $systemKind=\"hdd\" }",
	"$volumes=@()",
	"foreach ($v in @(Get-Volume|Where-Object { $_.DriveType -eq \"Fixed\" -and $_.DriveLetter })) { $kind=\"unknown\"; try { $p=Get-Partition -DriveLetter ([string]$v.DriveLetter); $d=Get-PhysicalDisk -DeviceNumber $p.DiskNumber; if ($d.BusType -eq \"NVMe\") { $kind=\"nvme\" } elseif ($d.MediaType -eq \"SSD\") { $kind=\"ssd\" } elseif ($d.MediaType -eq \"HDD\") { $kind=\"hdd\" } } catch {}; $volumes += [ordered]@{mount=([string]$v.DriveLetter)+\":\";totalGb=[math]::Round($v.Size/1GB,1);freeGb=[math]::Round($v.SizeRemaining/1GB,1);kind=$kind} }",
	"[ordered]@{system=[ordered]@{model=[string]$physical.FriendlyName;bus=[string]$physical.BusType;media=[string]$physical.MediaType;kind=$systemKind;sizeGb=[math]::Round($disk.Size/1GB,1);mount=[string]$env:SystemDrive};volumes=$volumes}|ConvertTo-Json -Compress -Depth 5"
]);
var HARDWARE_DISPLAYS_SCRIPT = oneLine([
	...POWERSHELL_PREFIX$3,
	"$refresh=60",
	"$width=0",
	"$height=0",
	"$controllers=@(Get-CimInstance -ClassName Win32_VideoController)",
	"if ($controllers.Count -gt 0) { if ([int]$controllers[0].CurrentRefreshRate -gt 0) { $refresh=[int]$controllers[0].CurrentRefreshRate }; $width=[int]$controllers[0].CurrentHorizontalResolution; $height=[int]$controllers[0].CurrentVerticalResolution }",
	"$screens=@()",
	"try { Add-Type -AssemblyName System.Windows.Forms -ErrorAction Stop; foreach ($screen in [System.Windows.Forms.Screen]::AllScreens) { $screens += [ordered]@{width=[int]$screen.Bounds.Width;height=[int]$screen.Bounds.Height;primary=[bool]$screen.Primary;refresh=$refresh} } } catch {}",
	"if ($screens.Count -eq 0 -and $width -gt 0 -and $height -gt 0) { $screens += [ordered]@{width=$width;height=$height;primary=$true;refresh=$refresh} }",
	"[ordered]@{screens=$screens}|ConvertTo-Json -Compress -Depth 4"
]);
function parseJsonObject(stdout) {
	const trimmed = stdout.trim();
	if (!trimmed) return null;
	try {
		const value = JSON.parse(trimmed);
		return typeof value === "object" && value !== null && !Array.isArray(value) ? value : null;
	} catch {
		return null;
	}
}
function readRecord(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value) ? value : null;
}
function readArray(value) {
	if (Array.isArray(value)) return value;
	if (value === null || value === void 0) return [];
	return [value];
}
function readString(value, maxLength = 300) {
	if (typeof value !== "string" && typeof value !== "number") return "";
	return String(value).trim().slice(0, maxLength);
}
function readNumber(value) {
	if (typeof value === "number" && Number.isFinite(value)) return value;
	if (typeof value === "string" && value.trim() !== "") {
		const parsed = Number(value);
		return Number.isFinite(parsed) ? parsed : null;
	}
	return null;
}
function readBooleanish(value) {
	if (typeof value === "boolean") return value;
	if (value === 1 || value === "1" || value === "true" || value === "True") return true;
	if (value === 0 || value === "0" || value === "false" || value === "False") return false;
	return null;
}
