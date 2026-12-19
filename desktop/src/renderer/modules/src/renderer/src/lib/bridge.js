// src/renderer/src/lib/bridge.ts
var BridgeError = class extends Error {
  code;
  messageKey;
  appError;
  constructor(error) {
    super(error.messageKey);
    this.name = "BridgeError";
    this.code = error.code;
    this.messageKey = error.messageKey;
    this.appError = error;
  }
};
function unwrap(result) {
  if (!result.ok) throw new BridgeError(result.error);
  return result.value;
}
function friendlyBridgeError(error) {
  if (error instanceof BridgeError) return error.messageKey;
  if (error instanceof Error && error.message) return error.message;
  return "INTERNAL";
}
function getBridge() {
  if (!window.postformat)
    throw new BridgeError({
      code: "INTERNAL",
      messageKey: "errors.bridge.unavailable",
      params: {},
      retryable: false,
    });
  return window.postformat;
}
