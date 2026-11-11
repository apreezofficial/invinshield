'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { telemetry } from './client.js';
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
export function InvinShield({ siteKey, fieldName = 'invinshield_token', honeypotFieldName = '_invinshield_hp', refreshIntervalMs = 1500, onToken, }) {
    const [token, setToken] = useState('');
    const inputRef = useRef(null);
    useEffect(() => {
        telemetry.init({ siteKey });
        const refresh = () => {
            const next = telemetry.getToken();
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
    const tokenInput = React.createElement('input', {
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
    const honeypotInput = React.createElement('input', {
        type: 'text',
        name: honeypotFieldName,
        defaultValue: '',
        tabIndex: -1,
        autoComplete: 'off',
        'aria-hidden': true,
        style: HONEYPOT_STYLE,
    });
    return React.createElement(React.Fragment, null, tokenInput, honeypotInput);
}
/**
 * Drop-in <form> replacement with built-in invisible InvinShield protection.
 */
export function InvinShieldForm({ siteKey, fieldName = 'invinshield_token', honeypotFieldName = '_invinshield_hp', onSubmit, onProtectedSubmit, children, ...formProps }) {
    const handleSubmit = (e) => {
        if (onProtectedSubmit) {
            const currentTelemetry = telemetry.getTelemetry();
            const token = telemetry.getToken();
            onProtectedSubmit(e, { token, telemetry: currentTelemetry });
        }
        onSubmit?.(e);
    };
    return React.createElement('form', { ...formProps, onSubmit: handleSubmit }, React.createElement(InvinShield, { siteKey, fieldName, honeypotFieldName }), children);
}
/**
 * React hook for programmatic access to InvinShield tokens, headers, and live telemetry.
 */
export function useInvinShield(options) {
    const [ready, setReady] = useState(false);
    useEffect(() => {
        telemetry.init({ siteKey: options?.siteKey });
        setReady(true);
    }, [options?.siteKey]);
    const getTelemetry = useCallback(() => telemetry.getTelemetry(), []);
    const getToken = useCallback(() => telemetry.getToken(), []);
    const getHeaders = useCallback(() => telemetry.getHeaders(), []);
    return {
        ready,
        getTelemetry,
        getToken,
        getHeaders,
    };
}
