import { describe, expect, it } from '@jest/globals';
import { validateScalingConfig } from './scaling-validation.js';

const valid = { minInstances: 1, maxInstances: 10, scaleUpThresholdCPU: 70, scaleDownThresholdCPU: 30, scaleDownCooldown: 300 };

describe('validateScalingConfig', () => {
  it('accepts a valid scaling policy', () => expect(validateScalingConfig(valid)).toEqual([]));
  it('rejects min above max', () => expect(validateScalingConfig({ ...valid, minInstances: 11 })).toContain('Minimum instances cannot exceed maximum instances.'));
  it('rejects inverted thresholds', () => expect(validateScalingConfig({ ...valid, scaleDownThresholdCPU: 75 })).toContain('Scale-down CPU must be below scale-up CPU.'));
  it('rejects unsafe provider-neutral bounds', () => expect(validateScalingConfig({ ...valid, maxInstances: 101 })).toContain('Maximum instances must be an integer from 1 to 100.'));
});
