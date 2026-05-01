import { useEffect, useRef } from 'react';
import { useSimStore } from '../store/simulationStore';
import { ALARM_THRESHOLDS } from '../utils/alarmThresholds';
import type { ProcessState } from '../types/simulation';

/**
 * Monitors processState for threshold crossings and injects alarms.
 * Rising-edge only: alarm fires once when the threshold is crossed,
 * and only re-fires after the value has returned below the threshold
 * minus hysteresis (preventing alarm spam).
 */
export function useAlarmLog() {
  // Track which alarms are currently "active" (above threshold) to implement rising-edge detection
  const activeAlarmsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const unsubscribe = useSimStore.subscribe((state) => {
      if (state.simStatus !== 'running') return;

      const s: ProcessState = state.processState;

      for (const threshold of ALARM_THRESHOLDS) {
        const value = s[threshold.parameter] as number;
        const tag = threshold.tag;
        const isActive = activeAlarmsRef.current.has(tag);

        let inAlarm = false;
        if (threshold.highLimit !== undefined) {
          inAlarm = value >= threshold.highLimit;
        } else if (threshold.lowLimit !== undefined) {
          inAlarm = value <= threshold.lowLimit;
        }

        // Rising edge: fire alarm
        if (inAlarm && !isActive) {
          activeAlarmsRef.current.add(tag);
          state._appendAlarm({
            simTime: s.simTime,
            tag,
            message: threshold.message,
            priority: threshold.priority,
          });
        }

        // Clear: value has returned inside the hysteresis band
        if (isActive && !inAlarm) {
          let cleared = false;
          if (threshold.highLimit !== undefined) {
            cleared = value < threshold.highLimit - threshold.hysteresis;
          } else if (threshold.lowLimit !== undefined) {
            cleared = value > threshold.lowLimit + threshold.hysteresis;
          }
          if (cleared) {
            activeAlarmsRef.current.delete(tag);
          }
        }
      }
    });

    return unsubscribe;
  }, []);

  // Reset active alarm tracking on simulation reset
  const simStatus = useSimStore((s) => s.simStatus);
  useEffect(() => {
    if (simStatus === 'idle') {
      activeAlarmsRef.current.clear();
    }
  }, [simStatus]);
}
