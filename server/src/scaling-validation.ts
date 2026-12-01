export type ScalingValues = {
  minInstances: number;
  maxInstances: number;
  scaleUpThresholdCPU: number;
  scaleDownThresholdCPU: number;
  scaleDownCooldown: number;
};

export function validateScalingConfig(value: ScalingValues): string[] {
  const errors: string[] = [];
  if (!Number.isInteger(value.minInstances) || value.minInstances < 1) errors.push('Minimum instances must be a positive integer.');
  if (!Number.isInteger(value.maxInstances) || value.maxInstances > 100 || value.maxInstances < 1) errors.push('Maximum instances must be an integer from 1 to 100.');
  if (value.minInstances > value.maxInstances) errors.push('Minimum instances cannot exceed maximum instances.');
  if (value.scaleDownThresholdCPU < 0 || value.scaleDownThresholdCPU > 100) errors.push('Scale-down CPU must be between 0 and 100.');
  if (value.scaleUpThresholdCPU < 1 || value.scaleUpThresholdCPU > 100) errors.push('Scale-up CPU must be between 1 and 100.');
  if (value.scaleDownThresholdCPU >= value.scaleUpThresholdCPU) errors.push('Scale-down CPU must be below scale-up CPU.');
  if (!Number.isInteger(value.scaleDownCooldown) || value.scaleDownCooldown < 60 || value.scaleDownCooldown > 3600) errors.push('Cooldown must be an integer from 60 to 3600 seconds.');
  return errors;
}
