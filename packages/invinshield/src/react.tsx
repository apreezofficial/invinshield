'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { telemetry } from './client.js';
import type { TelemetryData } from './types.js';

export interface InvinShieldProps {
  /** Optional public site key (e.g. invin_pk_live_xxxx). */
  siteKey?: string;
  /** Hidden form input name (default: "invinshield_token"). */
  fieldName?: string;
  /** How often in ms to refresh the hidden token while user interacts (default: 1500). */
  refreshIntervalMs?: number;
  /** Called whenever a fresh token is generated. */
  onToken?: (token: string) => void;
}

/**
 * Drop-in invisible React component.
 * Mounts passive telemetry and injects a hidden `invinshield_token` input into your form.
 */
export function InvinShield({
  siteKey,
  fieldName = 'invinshield_token',
  refreshIntervalMs = 1500,
  onToken,
}: InvinShieldProps) {
  const [token, setToken] = useState<string>('');

  useEffect(() => {
    telemetry.init({ siteKey });

    const refresh = () => {
      const next = telemetry.getToken();
      setToken(next);
      onToken?.(next);
    };

    refresh();
    const timer = window.setInterval(refresh, refreshIntervalMs);
    return () => window.clearInterval(timer);
  }, [siteKey, refreshIntervalMs, onToken]);

  return React.createElement('input', {
    type: 'hidden',
    name: fieldName,
    value: token,
    readOnly: true,
    'data-invinshield': 'true',
  });
}

/**
 * React hook for programmatic access to InvinShield tokens and live telemetry.
 */
export function useInvinShield(options?: { siteKey?: string }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    telemetry.init({ siteKey: options?.siteKey });
    setReady(true);
  }, [options?.siteKey]);

  const getTelemetry = useCallback((): TelemetryData => telemetry.getTelemetry(), []);
  const getToken = useCallback((): string => telemetry.getToken(), []);

  return {
    ready,
    getTelemetry,
    getToken,
  };
}
