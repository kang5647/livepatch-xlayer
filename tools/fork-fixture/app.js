export function evaluate(input, config) {
  const {used, requested}=input;
  if (![used, requested].every(Number.isInteger)||used<0||requested<1||used>config.capacity) return {status:'invalid'};
  return {status:used+requested<=config.capacity?'available':'full'};
}
