// src/main/desktop/trayManager.ts
var TRAY_ICON_DATA_URL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAALJSURBVFhHxdfbS1RBHAfwefSx/6C3IIouFLFRRBGFEUVUkpax2q5tm9lqXtZ1V3e2XRExLdPSvGRRhEREFBERIkVEhFpv0XUf981zmTMrS8Q3ftvq2mIwB8Ezj+fl8z0zv5n5DWMFI+G1Nl32WhUxn+RRv+St1ZKHayQPByQPBSQP1kneWC95faPk9UHB60KCB8KC17QKXh0V3B8T3B8X3NcueFWH4J5OwSu7BK/sFtx9xag41Wu4Cs3sSLilK+5Jf45XpRHzpcH9Em3VEpEaiXBAIlQrEbwk0dQg0dAkUd9soa7FQiBi4WKbhQtRC+djFvxxC752C2c7BLydAme6BCq7Bdw9AqevCZRfFzjZZ6ZK+/Xif/CEJ40VwfsFym6aODFoomTIqGBRN4oSHplcedzE8WFTYwmvdDmCj5g4OmqCxbyy1in8yBgF8EnuFH74rglGW80p/NA9E4z2uVP4wfsGWO6QcQQ/8IAC0AlnA7/zBUuP2QwiNvHicQMse7wq4vTnY18L5cXjFwZt4PsfGmB0tqviNO23v+Ws2QyiuWmPTP1eiDAzoY7ve2SA0cWiitOaLw7QOr/m4xmkcp9THy1lfO9jAyx7qyniVHCj3/MB5te8ZTo/A9OT6vieJxSArlRFnKp9ZD7AUkPPoNEGvvupAZa9zxVx2mpD/wmQ+mTZ+nPCdz3TwaiZUMWp4IZ+5EQtg5CNal8K3/lcB6NORhWnghv8mQ8QXCa+44UORm2UKk4FtxBAzyC4THz7Sx3sbw+nhtMJN5DMB7BbcIW46xUFyDaQaridE04F3zahg1H36hS+dVIHo9bZKXzLax2M+nan8M1vNLDco8ERfONbCkAvFofwDe80MHeP2ewUvv69Blbeqxc7ha/7QDNwVVtV1mfOOYGvndKQfRuW3tDPOYGvmdEGFh6oJbf05mPDxtzK4bNjq5PJoj+LP3CTtWKouQAAAABJRU5ErkJggg==";
var TrayManager = class {
	options;
	tray = null;
	constructor(options) {
		this.options = options;
	}
	getSettings() {
		return this.options.settings.getTraySettings();
	}
	updateSettings(settings) {
		const saved = this.options.settings.setTraySettings(settings);
		this.apply(saved);
		return saved;
	}
	apply(settings = this.getSettings()) {
		if (!settings.enabled) {
			this.destroy();
			const window = this.options.getMainWindow();
			if (window && !window.isDestroyed() && !window.isVisible()) this.options.showMainWindow();
			return;
		}
		if (!this.tray) try {
			const icon = electron.nativeImage.createFromDataURL(TRAY_ICON_DATA_URL);
			if (icon.isEmpty()) throw new Error("ícone vazio");
			this.tray = new electron.Tray(icon);
			this.tray.setToolTip("PostFormat");
			this.tray.on("click", () => this.options.showMainWindow());
			this.tray.on("double-click", () => this.options.showMainWindow());
			this.options.logger?.info("tray.created");
		} catch {
			this.options.logger?.warn("tray.create_failed");
			return;
		}
		this.tray.setContextMenu(electron.Menu.buildFromTemplate([
			{
				label: "Abrir PostFormat",
				click: () => this.options.showMainWindow()
			},
			{ type: "separator" },
			{
				label: "Sair do PostFormat",
				click: () => this.options.onQuit()
			}
		]));
	}
	destroy() {
		if (!this.tray) return;
		this.tray.destroy();
		this.tray = null;
		this.options.logger?.info("tray.destroyed");
	}
};
