'use client';
"use strict";
'use client';
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvinShield = InvinShield;
exports.InvinShieldForm = InvinShieldForm;
exports.useInvinShield = useInvinShield;
const react_1 = __importStar(require("react"));
const client_js_1 = require("./client.js");
const HONEYPOT_STYLE = {
    position: 'absolute',
    left: '-9999px',
    top: '-9999px',
    width: '1px',
    height: '1px',
    opacity: 0,
    pointerEvents: 'none',
};
/**
 * Drop-in invisible React component.
 * Mounts passive telemetry, injects a hidden `invinshield_token` input + optional invisible honeypot,
 * and automatically refreshes the token right when the parent <form> submits.
 */
function InvinShield({ siteKey, fieldName = 'invinshield_token', honeypotFieldName = '_invinshield_hp', refreshIntervalMs = 1500, onToken, }) {
    const [token, setToken] = (0, react_1.useState)('');
    const inputRef = (0, react_1.useRef)(null);
    (0, react_1.useEffect)(() => {
        client_js_1.telemetry.init({ siteKey });
        const refresh = () => {
            const next = client_js_1.telemetry.getToken();
            if (inputRef.current) {
                inputRef.current.value = next;
            }
            setToken(next);
            onToken?.(next);
        };
        refresh();
        const timer = window.setInterval(refresh, refreshIntervalMs);
        // Refresh synchronously right when the enclosing <form> submits
        const parentForm = inputRef.current?.closest('form');
        parentForm?.addEventListener('submit', refresh, { capture: true });
        parentForm?.addEventListener('formdata', refresh);
        return () => {
            window.clearInterval(timer);
            parentForm?.removeEventListener('submit', refresh, { capture: true });
            parentForm?.removeEventListener('formdata', refresh);
        };
    }, [siteKey, refreshIntervalMs, onToken]);
    const tokenInput = react_1.default.createElement('input', {
        ref: inputRef,
        type: 'hidden',
        name: fieldName,
        value: token,
        readOnly: true,
        'data-invinshield': 'true',
    });
    if (honeypotFieldName === false) {
        return tokenInput;
    }
    const honeypotInput = react_1.default.createElement('input', {
        type: 'text',
        name: honeypotFieldName,
        defaultValue: '',
        tabIndex: -1,
        autoComplete: 'off',
        'aria-hidden': true,
        style: HONEYPOT_STYLE,
    });
    return react_1.default.createElement(react_1.default.Fragment, null, tokenInput, honeypotInput);
}
/**
 * Drop-in <form> replacement with built-in invisible InvinShield protection.
 */
function InvinShieldForm({ siteKey, fieldName = 'invinshield_token', honeypotFieldName = '_invinshield_hp', onSubmit, onProtectedSubmit, children, ...formProps }) {
    const handleSubmit = (e) => {
        if (onProtectedSubmit) {
            const currentTelemetry = client_js_1.telemetry.getTelemetry();
            const token = client_js_1.telemetry.getToken();
            onProtectedSubmit(e, { token, telemetry: currentTelemetry });
        }
        onSubmit?.(e);
    };
    return react_1.default.createElement('form', { ...formProps, onSubmit: handleSubmit }, react_1.default.createElement(InvinShield, { siteKey, fieldName, honeypotFieldName }), children);
}
/**
 * React hook for programmatic access to InvinShield tokens, headers, and live telemetry.
 */
function useInvinShield(options) {
    const [ready, setReady] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        client_js_1.telemetry.init({ siteKey: options?.siteKey });
        setReady(true);
    }, [options?.siteKey]);
    const getTelemetry = (0, react_1.useCallback)(() => client_js_1.telemetry.getTelemetry(), []);
    const getToken = (0, react_1.useCallback)(() => client_js_1.telemetry.getToken(), []);
    const getHeaders = (0, react_1.useCallback)(() => client_js_1.telemetry.getHeaders(), []);
    return {
        ready,
        getTelemetry,
        getToken,
        getHeaders,
    };
}
