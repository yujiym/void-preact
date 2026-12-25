import { useActionState, useContext, useLayoutEffect, useMemo } from 'preact/hooks';
import {
<<<<<<< void-preact
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'preact/hooks';
import {
  changedFormErrorKeys,
=======
>>>>>>> new upstream
  cloneFormValue,
  formHasChanges,
  formReplyFromAction,
  interpolateRouteParams,
  submitAction,
} from 'void/pages-client';
import type { FormReply, FormState, VoidActionError } from 'void/pages-client';
import type {
  ActionFormOptions,
  ActionUrl,
  ResolveActionBody,
  ResolveActionResult,
} from 'void/routes';
import { ErrorsContext, RouterContext } from './context.ts';
import { useFormController } from './form-binding.ts';

const NO_ERRORS: Record<string, string> = {};

// Submit methods are native form actions that take FormData.
type FormReturn<TData, TResult = undefined> = FormState<TData, 'setters', TResult> &
  Readonly<{
    setData: <K extends keyof TData & string>(field: K, value: TData[K]) => void;
    post(formData: FormData): void;
    put(formData: FormData): void;
    patch(formData: FormData): void;
    delete(formData: FormData): void;
  }>;

type FormOptions = {
  params?: Record<string, string> | undefined;
  resetOnSuccess?: boolean | undefined;
  throwOnError?: boolean | undefined;
  preserveScroll?: boolean | undefined;
  onSuccess?: ((result?: unknown) => void | Promise<void>) | undefined;
  onError?: ((error: Record<string, string> | VoidActionError) => void | Promise<void>) | undefined;
};

/**
 * An action that answers with a page has no result to hand over, so its callback keeps the
 * zero-argument signature. An action with a result can still redirect or be served by an older
 * server, which calls the callback without one.
 */
type ActionSuccessCallback<U extends string> = [ResolveActionResult<U>] extends [undefined]
  ? () => void | Promise<void>
  : (result: ResolveActionResult<U> | undefined) => void | Promise<void>;

// Typed overload — full inference from PageActionMap (requires codegen)
export function useForm<U extends ActionUrl & string>(
  url: U,
  defaults: ResolveActionBody<U>,
  options?: ActionFormOptions<U> &
    Pick<FormOptions, 'onError' | 'preserveScroll'> &
    Readonly<{ onSuccess?: ActionSuccessCallback<U> | undefined }>,
): FormReturn<ResolveActionBody<U>, ResolveActionResult<U>>;

export function useForm(
  url: string,
  defaults: Record<string, unknown>,
  options?: FormOptions,
): FormReturn<Record<string, unknown>, unknown> {
  const router = useContext(RouterContext);
<<<<<<< void-preact
  const [data, setDataState] = useState<Record<string, unknown>>(() => cloneFormValue(defaults));
  const [initialDefaults] = useState<Record<string, unknown>>(() => cloneFormValue(defaults));
  const [errorEdits, setErrorEdits] = useState<ErrorEdits | null>(null);
  const [expiredOutcome, setExpiredOutcome] = useState<SubmissionOutcome | null>(null);

  const dataRef = useRef(data);
  const callbackOutcomeRef = useRef<SubmissionOutcome | null>(null);

  const runErrorCallback = async (
    nextOutcome: SubmissionOutcome,
    errorArg: Record<string, string> | VoidActionError,
  ): Promise<SubmissionOutcome> => {
    callbackOutcomeRef.current = nextOutcome;
    try {
      await options?.onError?.(errorArg);
    } finally {
      if (callbackOutcomeRef.current === nextOutcome) {
        callbackOutcomeRef.current = null;
      }
    }
    return nextOutcome;
  };

  const [outcome, setOutcome] = useState<SubmissionOutcome>(() => ({
    status: 'idle',
    defaults: initialDefaults,
  }));
  const outcomeRef = useRef(outcome);
  const [pendingCount, setPendingCount] = useState(0);
  const [failure, setFailure] = useState<{ error: unknown } | null>(null);
  const queueRef = useRef<Promise<void>>(Promise.resolve());
  if (failure) {
    throw failure.error;
  }
  const pending = pendingCount > 0;

  const submit = async (
    previousOutcome: SubmissionOutcome,
    payload: SubmitPayload,
  ): Promise<SubmissionOutcome> => {
      if (!router) {
        throw new Error('useForm(): requires the Void Router.');
      }

      let result;
      try {
        // Params are filled in on submit, so a param that would change the
        // request path (such as "..") fails this submit, not the page render.
        result = await submitAction(
          router,
          interpolateRouteParams(url, options?.params),
          {
            method: payload.method,
            data: payload.snapshot,
            preserveScroll: options?.preserveScroll,
            _resolveOnShell: true,
          },
          options,
        );
      } catch (submitError) {
        if (isAbortError(submitError)) {
          return { status: 'idle', defaults: previousOutcome.defaults };
        }
        throw submitError;
      }

      if (!result.ok) {
        const validationErrors = isCallSiteActionError(result.error)
          ? getValidationErrors(result.error.body)
          : null;
        if (validationErrors) {
          return runErrorCallback(
=======
  const pageErrors = useContext(ErrorsContext);
  const { controller, snapshot, data, readData, setData } = useFormController(defaults, pageErrors);
  useLayoutEffect(() => controller.syncPageErrors(pageErrors), [controller, pageErrors]);

  // The submission's state commits with the page it renders, so it shows once pending ends.
  const [, dispatch, pending] = useActionState(
    async (
      _: null,
      submitted: {
        method: string;
        data: Record<string, unknown>;
        dataAtDispatch: Record<string, unknown>;
      },
    ) => {
      await controller.submit(
        async (body) => {
          if (!router) {
            throw new Error('useForm(): requires the Void Router.');
          }
          // Params are filled in on submit, so a param that would change the
          // request path (such as "..") fails this submit, not the page render.
          const reply = await submitAction(
            router,
            interpolateRouteParams(url, options?.params),
>>>>>>> new upstream
            {
              method: submitted.method,
              data: body,
              preserveScroll: options?.preserveScroll,
              _resolveOnShell: true,
            },
            options,
          );
<<<<<<< void-preact
        }
        return runErrorCallback(
          {
            status: 'error',
            defaults: previousOutcome.defaults,
            error: result.error,
          },
          result.error,
        );
      }

      const nextDefaults = options?.resetOnSuccess
        ? cloneFormValue(initialDefaults)
        : cloneFormValue(payload.snapshot);
      const nextOutcome: SubmissionOutcome = { status: 'success', defaults: nextDefaults };
      // Helpers called after an await still belong to this successful submission.
      callbackOutcomeRef.current = nextOutcome;
      try {
        await options?.onSuccess?.();
      } finally {
        if (callbackOutcomeRef.current === nextOutcome) {
          callbackOutcomeRef.current = null;
        }
      }
      if (options?.resetOnSuccess && dataRef.current === payload.dispatchData) {
        dataRef.current = cloneFormValue(initialDefaults);
        setDataState(dataRef.current);
      }
      return nextOutcome;
  };

  // Preact has no useActionState. Submits run one at a time, in order, each seeing
  // the previous outcome. A failed submit reaches the nearest error boundary.
  const submitRef = useRef(submit);
  submitRef.current = submit;
  const dispatchAction = useCallback((payload: SubmitPayload) => {
    setPendingCount((count) => count + 1);
    queueRef.current = queueRef.current
      .then(async () => {
        outcomeRef.current = await submitRef.current(outcomeRef.current, payload);
        setOutcome(outcomeRef.current);
      })
      .catch((error: unknown) => setFailure({ error }))
      .finally(() => setPendingCount((count) => count - 1));
    return queueRef.current;
  }, []);

  const defaultsState = outcome.defaults;
  const hasChanges = useMemo(() => {
    return Object.keys(defaultsState).some(
      (key) => !isEqualFormValue(data[key], defaultsState[key]),
    );
  }, [data, defaultsState]);

  const setData = useCallback(
    (field: string, value: unknown) => {
      const previous = dataRef.current;
      const next = { ...previous, [field]: value };
      dataRef.current = next;
      setDataState(next);
      const target = callbackOutcomeRef.current ?? outcome;
      setErrorEdits((prev) => {
        const current = resolveOutcomeErrors(target, prev);
        const affected = changedFormErrorKeys(current, previous, next);
        if (affected.length === 0) {
          return prev;
        }
        return {
          ...(prev?.source === target ? prev : { source: target }),
          errors: omitFormErrors(current, affected),
        };
      });
    },
    [outcome],
  );

  const reset = useCallback(
    (...args: ReadonlyArray<string | FormResetOptions>) => {
      const { initial, fields } = parseFormResetArgs(args);
      const target = callbackOutcomeRef.current ?? outcome;
      const source = initial ? initialDefaults : target.defaults;
      if (fields.length === 0) {
        dataRef.current = cloneFormValue(source);
      } else {
        const next = { ...dataRef.current };
        for (const field of fields) {
          next[field] = cloneFormValue(source[field]);
        }
        dataRef.current = next;
      }
      setDataState(dataRef.current);
    },
    [initialDefaults, outcome],
  );

  const clearErrors = useCallback(
    (...fields: ReadonlyArray<string>) => {
      const target = callbackOutcomeRef.current ?? outcome;
      const data = dataRef.current;
      setErrorEdits((prev) => {
        const base = prev?.source === target ? prev : { source: target };
        if (fields.length === 0) {
          return { ...base, errors: EMPTY_ERRORS };
        }
        const current = resolveOutcomeErrors(target, prev);
        const next = omitFormErrors(current, formErrorKeysWithin(current, fields, data));
        return { ...base, errors: next };
      });
    },
    [outcome],
  );

  const setError = useCallback(
    (field: string, message: string) => {
      const target = callbackOutcomeRef.current ?? outcome;
      setErrorEdits((prev) => ({
        ...(prev?.source === target ? prev : { source: target }),
        errors: { ...resolveOutcomeErrors(target, prev), [field]: message },
      }));
=======
          return formReplyFromAction(reply);
        },
        {
          data: submitted.data,
          dataAtDispatch: submitted.dataAtDispatch,
          resetOnSuccess: options?.resetOnSuccess,
          settled: (reply) => runFormCallback(reply, options),
          showsSuccessOnCommit: true,
        },
      );
      return null;
>>>>>>> new upstream
    },
    null,
  );

  // Each submit sends the data from when it was dispatched, even while an earlier one runs.
  const methods = useMemo(() => {
    const submit = (method: string) => (_formData: FormData) => {
      const dataAtDispatch = readData();
      dispatch({ method, data: cloneFormValue(dataAtDispatch), dataAtDispatch });
    };
    return {
      post: submit('POST'),
      put: submit('PUT'),
      patch: submit('PATCH'),
      delete: submit('DELETE'),
    };
  }, [dispatch, readData]);

  const recentlySuccessful = !pending && snapshot.recentlySuccessful;
  // The success shows once the transition commits, which can be well after the reply.
  useLayoutEffect(() => {
    if (recentlySuccessful) {
      controller.successShown();
    }
<<<<<<< void-preact
    const timer = setTimeout(() => {
      setExpiredOutcome(outcome);
    }, 2000);
    return () => clearTimeout(timer);
  }, [outcome]);

  const dispatchMethodAction = useCallback(
    // The returned promise keeps useFormStatus pending until this submit settles.
    (method: string) => (_formData: FormData) =>
      dispatchAction({
        method,
        snapshot: cloneFormValue(dataRef.current),
        dispatchData: dataRef.current,
      }),
    [dispatchAction],
  );

  const post = useMemo(() => dispatchMethodAction('POST'), [dispatchMethodAction]);
  const put = useMemo(() => dispatchMethodAction('PUT'), [dispatchMethodAction]);
  const patch = useMemo(() => dispatchMethodAction('PATCH'), [dispatchMethodAction]);
  const deleteAction = useMemo(() => dispatchMethodAction('DELETE'), [dispatchMethodAction]);
=======
  }, [controller, recentlySuccessful]);
>>>>>>> new upstream

  return {
    data,
    setData,
    errors: pending ? NO_ERRORS : snapshot.errors,
    error: pending ? null : snapshot.error,
    pending,
    hasChanges: formHasChanges(data, snapshot.defaults),
    wasSuccessful: !pending && snapshot.wasSuccessful,
    recentlySuccessful,
    result: pending ? undefined : snapshot.result,
    ...methods,
    reset: controller.reset,
    setError: controller.setError,
    clearErrors: controller.clearErrors,
    clearError: controller.clearError,
  };
}

function runFormCallback(reply: FormReply, options: FormOptions | undefined) {
  if (reply.kind === 'validation') {
    return options?.onError?.(reply.errors);
  }
  if (reply.kind === 'error') {
    return options?.onError?.(reply.error);
  }
  // An action that answered with a page published no result, such as a redirect or an
  // older server. The callback then runs the way it did before actions had results.
  return 'result' in reply ? options?.onSuccess?.(reply.result) : options?.onSuccess?.();
}
