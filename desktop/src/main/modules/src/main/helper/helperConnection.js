// src/main/helper/helperConnection.ts
var MAX_QUEUED_RESPONSES = 16;
function connectionClosedError() {
	return new AppErrorException(createAppError({
		code: "HELPER_UNAVAILABLE",
		messageKey: "errors.helper.connectionClosed",
		retryable: true
	}));
}
/**
* Framing JSON-lines do lado do main. As requisições são serializadas pelo
* HelperClient; ainda assim, o leitor mantém uma fila pequena de respostas.
*/
var HelperConnection = class {
	socket;
	onClosed;
	buffer = "";
	pending = null;
	queued = [];
	closed = false;
	closeNotified = false;
	constructor(socket, onClosed) {
		this.socket = socket;
		this.onClosed = onClosed;
		socket.setEncoding("utf8");
		socket.setNoDelay(true);
		socket.on("data", (chunk) => this.handleData(chunk));
		socket.on("error", () => this.close());
		socket.on("close", () => this.close());
	}
	isOpen() {
		return !this.closed && !this.socket.destroyed && this.socket.writable;
	}
	async send(request) {
		const parsed = HelperRequestSchema.safeParse(request);
		if (!parsed.success) throw new AppErrorException(createAppError({
			code: "INTERNAL",
			messageKey: "errors.helper.invalidProtocolMessage",
			retryable: false
		}));
		if (!this.isOpen()) throw connectionClosedError();
		const payload = `${JSON.stringify(parsed.data)}\n`;
		await new Promise((resolve, reject) => {
			this.socket.write(payload, (error) => {
				if (error) {
					reject(connectionClosedError());
					return;
				}
				resolve();
			});
		});
	}
	nextResponse(timeoutMs) {
		if (this.queued.length > 0) {
			const response = this.queued.shift();
			if (response) return Promise.resolve(response);
		}
		if (this.closed || !this.isOpen()) return Promise.reject(connectionClosedError());
		if (this.pending) return Promise.reject(connectionClosedError());
		return new Promise((resolve, reject) => {
			const timer = setTimeout(() => {
				if (this.pending?.timer !== timer) return;
				this.pending = null;
				reject(new AppErrorException(createAppError({
					code: "TIMEOUT",
					messageKey: "errors.helper.responseTimeout",
					retryable: true
				})));
				this.close();
			}, timeoutMs);
			this.pending = {
				resolve,
				reject,
				timer
			};
		});
	}
	close() {
		if (this.closed && this.closeNotified) return;
		this.closed = true;
		if (this.pending) {
			clearTimeout(this.pending.timer);
			this.pending.reject(connectionClosedError());
			this.pending = null;
		}
		this.queued = [];
		if (!this.socket.destroyed) this.socket.destroy();
		if (!this.closeNotified) {
			this.closeNotified = true;
			this.onClosed?.();
		}
	}
	handleData(chunk) {
		if (this.closed) return;
		this.buffer += chunk;
		if (Buffer.byteLength(this.buffer, "utf8") > 1048576) {
			this.close();
			return;
		}
		let newlineIndex = this.buffer.indexOf("\n");
		while (newlineIndex >= 0) {
			const line = this.buffer.slice(0, newlineIndex).replace(/\r$/, "");
			this.buffer = this.buffer.slice(newlineIndex + 1);
			if (line.trim().length > 0) this.handleLine(line);
			newlineIndex = this.buffer.indexOf("\n");
		}
	}
	handleLine(line) {
		let json;
		try {
			json = JSON.parse(line);
		} catch {
			this.close();
			return;
		}
		const parsed = HelperResponseSchema.safeParse(json);
		if (!parsed.success) {
			this.close();
			return;
		}
		if (this.pending) {
			const pending = this.pending;
			this.pending = null;
			clearTimeout(pending.timer);
			pending.resolve(parsed.data);
			return;
		}
		if (this.queued.length >= MAX_QUEUED_RESPONSES) {
			this.close();
			return;
		}
		this.queued.push(parsed.data);
	}
};
