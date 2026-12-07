import { act as preactAct } from 'preact/test-utils';

export * from 'preact/compat';
export { default } from 'preact/compat';

// Captured at load so act still finishes while a test has fake timers on.
const realSetTimeout = globalThis.setTimeout;
const nextTask = () => new Promise((resolve) => realSetTimeout(resolve));

// React's sync act flushes before it returns, and its async act waits for pending actions.
// Preact's returns after one flush, so act also waits a task inside act: an async callback always,
// a sync one only when its result is awaited, so a later act is not nested in an unawaited one.
export function act(callback) {
  let result;
  let isAsync = false;
  const flushed = preactAct(() => {
    result = callback();
    if (result != null && typeof result.then === 'function') {
      isAsync = true;
      return result.then(async (value) => {
        result = value;
        await nextTask();
      });
    }
  });
  if (isAsync) {
    return flushed.then(() => result);
  }
  return {
    then(onFulfilled, onRejected) {
      return preactAct(nextTask)
        .then(() => result)
        .then(onFulfilled, onRejected);
    },
  };
}
