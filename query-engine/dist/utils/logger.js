"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
exports.logger = {
    info: (message, payload) => {
        console.log(`[INFO] ${message}`, payload ?? '');
    },
    warn: (message, payload) => {
        console.warn(`[WARN] ${message}`, payload ?? '');
    },
    error: (message, payload) => {
        console.error(`[ERROR] ${message}`, payload ?? '');
    }
};
