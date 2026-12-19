// src/main/security/electronSafeStorage.ts
/**
* DPAPI/safeStorage no Windows. O renderer nunca vê esta API.
* As strings protegidas são gravadas em arquivos 0600 do userData.
*/
var electronSafeStorage = {
	isAvailable: () => electron.safeStorage.isEncryptionAvailable(),
	encryptString: (value) => electron.safeStorage.encryptString(value).toString("base64"),
	decryptString: (value) => electron.safeStorage.decryptString(Buffer.from(value, "base64"))
};
