// One navigation only. Never place form input in a link or prefetch.
let pending: string | undefined;
export function queueName(value: string) {
  pending = value;
}
export function takeName() {
  const value = pending;
  pending = undefined;
  return value;
}
