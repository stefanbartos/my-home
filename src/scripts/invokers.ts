/**
 * Invoker Commands (commandfor/command on buttons) are Baseline only since
 * December 2025: load the polyfill only in browsers without native support.
 */
export function polyfillInvokers() {
    if (!("commandForElement" in HTMLButtonElement.prototype)) {
        void import("invokers-polyfill");
    }
}
