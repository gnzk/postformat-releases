// src/main/dialogs/dialogService.ts
function toFilters(filters) {
	return filters?.map((filter) => ({
		name: filter.name.slice(0, 80),
		extensions: filter.extensions.map((extension) => extension.replace(/^\./, "").slice(0, 20))
	}));
}
function absolutePaths(paths) {
	return paths.filter((value) => /^[A-Za-z]:\\/.test(value));
}
var DefaultDialogService = class {
	getMainWindow;
	constructor(options) {
		this.getMainWindow = options.getMainWindow;
	}
	async pickDirectory(options = {}) {
		const dialogOptions = {
			title: (options.title ?? "Escolher pasta").slice(0, 120),
			properties: ["openDirectory", "createDirectory"]
		};
		const window = this.getMainWindow();
		const result = window ? await electron.dialog.showOpenDialog(window, dialogOptions) : await electron.dialog.showOpenDialog(dialogOptions);
		if (result.canceled || !result.filePaths[0]) return null;
		return absolutePaths([result.filePaths[0]])[0] ?? null;
	}
	async pickFiles(options = {}) {
		const dialogOptions = {
			title: (options.title ?? "Escolher arquivos").slice(0, 120),
			properties: ["openFile", ...options.allowMultiple ? ["multiSelections"] : []],
			...options.filters ? { filters: toFilters(options.filters) } : {}
		};
		const window = this.getMainWindow();
		const result = window ? await electron.dialog.showOpenDialog(window, dialogOptions) : await electron.dialog.showOpenDialog(dialogOptions);
		if (result.canceled) return [];
		return absolutePaths(result.filePaths);
	}
	async pickSaveFile(options) {
		const dialogOptions = {
			title: options.title?.slice(0, 120) ?? "Salvar arquivo",
			defaultPath: options.defaultFileName,
			...options.filters ? { filters: toFilters(options.filters) } : {},
			properties: ["createDirectory", "showOverwriteConfirmation"]
		};
		const window = this.getMainWindow();
		const result = window ? await electron.dialog.showSaveDialog(window, dialogOptions) : await electron.dialog.showSaveDialog(dialogOptions);
		if (result.canceled || !result.filePath) return null;
		return absolutePaths([result.filePath])[0] ?? null;
	}
};
