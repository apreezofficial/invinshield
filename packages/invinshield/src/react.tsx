'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { telemetry } from './client.js';
import type { TelemetryData } from './types.js';

export interface InvinShieldProps {
  /** Optional public site key (e.g. invin_pk_live_xxxx). */
  siteKey?: string;
  /** Hidden form input name (default: "invinshield_token"). */
  fieldName?: string;
  /** Invisible honeypot field name (default: "_invinshield_hp"). Set false to disable. */
  honeypotFieldName?: string | false;
  /** How often in ms to refresh the hidden token while user interacts (default: 1500). */
  refreshIntervalMs?: number;
  /** Called whenever a fresh token is generated. */
  onToken?: (token: string) => void;
}

const HONEYPOT_STYLE: React.CSSProperties = {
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
export function InvinShield({
  siteKey,
  fieldName = 'invinshield_token',
  honeypotFieldName = '_invinshield_hp',
  refreshIntervalMs = 1500,
  onToken,
}: InvinShieldProps) {
  const [token, setToken] = useState<string>('');
  const inputRef = useRef<HTMLInputElement | null>(null);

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

export interface InvinShieldFormProps
  extends React.FormHTMLAttributes<HTMLFormElement> {
  siteKey?: string;
  fieldName?: string;
  honeypotFieldName?: string | false;
  /** Convenience submit handler that receives a fresh token & telemetry snapshot automatically. */
  onProtectedSubmit?: (
    event: React.FormEvent<HTMLFormElement>,
    shield: { token: string; telemetry: TelemetryData }
  ) => void;
}

/**
 * Drop-in <form> replacement with built-in invisible InvinShield protection.
 */
export function InvinShieldForm({
  siteKey,
  fieldName = 'invinshield_token',
  honeypotFieldName = '_invinshield_hp',
  onSubmit,
  onProtectedSubmit,
  children,
  ...formProps
}: InvinShieldFormProps) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    if (onProtectedSubmit) {
      const currentTelemetry = telemetry.getTelemetry();
      const token = telemetry.getToken();
      onProtectedSubmit(e, { token, telemetry: currentTelemetry });
    }
    onSubmit?.(e);
  };

  return React.createElement(
    'form',
    { ...formProps, onSubmit: handleSubmit },
    React.createElement(InvinShield, { siteKey, fieldName, honeypotFieldName }),
    children
  );
}

/**
 * React hook for programmatic access to InvinShield tokens, headers, and live telemetry.
 */
export function useInvinShield(options?: { siteKey?: string }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    telemetry.init({ siteKey: options?.siteKey });
    setReady(true);
  }, [options?.siteKey]);

  const getTelemetry = useCallback((): TelemetryData => telemetry.getTelemetry(), []);
  const getToken = useCallback((): string => telemetry.getToken(), []);
  const getHeaders = useCallback(
    (): Record<string, string> => telemetry.getHeaders(),
    []
  );

  return {
    ready,
    getTelemetry,
    getToken,
    getHeaders,
  };
}
