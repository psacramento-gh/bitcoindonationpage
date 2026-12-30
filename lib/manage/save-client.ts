import {
  MANAGE_RECONCILE_TIMEOUT_MS,
  MANAGE_SAVE_TIMEOUT_MS,
} from "@/lib/manage/constants";
import { persistedDraftsEqual } from "@/lib/manage/persisted-draft-equal";
import { pageToDraft, type PageDraft } from "@/lib/types";
import type { FieldErrors } from "@/lib/validation";

export type ManageReconcileResponse = {
  error?: string;
  publicCode?: string;
  slug?: string;
  updatedAt?: string;
  draft?: PageDraft;
};

export type ManagePatchResponse = {
  error?: string;
  errors?: FieldErrors;
  slug?: string;
  publicCode?: string;
};

export type ManageSaveOutcome =
  | { kind: "success"; slug: string; publicCode: string }
  | { kind: "validation_error"; message: string; errors: FieldErrors }
  | { kind: "auth_error"; message: string }
  | { kind: "rate_limit"; message: string }
  | { kind: "forbidden"; message: string }
  | { kind: "server_error"; message: string }
  | { kind: "unconfirmed"; message: string }
  | { kind: "concurrent_edit"; message: string }
  | { kind: "timeout"; message: string };

export type ManageSaveDeps = {
  fetch: typeof fetch;
  patchUrl?: string;
  reconcileUrl?: string;
  saveTimeoutMs?: number;
  reconcileTimeoutMs?: number;
};

function isAbortError(error: unknown): boolean {
  return (
    error instanceof DOMException &&
    (error.name === "AbortError" || error.name === "TimeoutError")
  );
}

async function readJson<T>(response: Response): Promise<T | null> {
  try {
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchManageSavedState(
  deps: ManageSaveDeps
): Promise<ManageReconcileResponse | null> {
  const fetchFn = deps.fetch;
  const reconcileUrl = deps.reconcileUrl ?? "/api/manage";
  const reconcileTimeoutMs = deps.reconcileTimeoutMs ?? MANAGE_RECONCILE_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), reconcileTimeoutMs);
  try {
    const response = await fetchFn(reconcileUrl, {
      method: "GET",
      signal: controller.signal,
    });
    const data = await readJson<ManageReconcileResponse>(response);
    if (!response.ok || !data?.draft) {
      return null;
    }
    return data;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function reconcileUncertainSave(input: {
  submitted: PageDraft;
  savedDraft: PageDraft;
  deps: ManageSaveDeps;
}): Promise<ManageSaveOutcome> {
  const state = await fetchManageSavedState(input.deps);
  if (!state?.draft) {
    return {
      kind: "unconfirmed",
      message:
        "We could not confirm whether your changes were saved. Your edits are still here — reload the page when your connection is stable to see what is live.",
    };
  }
  const serverDraft = state.draft;
  if (persistedDraftsEqual(serverDraft, input.submitted)) {
    return {
      kind: "success",
      slug: state.slug ?? input.submitted.slug,
      publicCode: state.publicCode ?? "",
    };
  }
  if (persistedDraftsEqual(serverDraft, input.savedDraft)) {
    return {
      kind: "server_error",
      message: "Unable to save changes. Please try again.",
    };
  }
  return {
    kind: "concurrent_edit",
    message:
      "The published page was changed elsewhere while this save was in flight. Reload to see the latest version, then review your edits before saving again.",
  };
}

export async function saveManageDraft(input: {
  submitted: PageDraft;
  savedDraft: PageDraft;
  deps?: Partial<ManageSaveDeps>;
}): Promise<ManageSaveOutcome> {
  const deps: ManageSaveDeps = {
    fetch: input.deps?.fetch ?? fetch,
    patchUrl: input.deps?.patchUrl,
    reconcileUrl: input.deps?.reconcileUrl,
    saveTimeoutMs: input.deps?.saveTimeoutMs,
    reconcileTimeoutMs: input.deps?.reconcileTimeoutMs,
  };
  const patchUrl = deps.patchUrl ?? "/api/manage";
  const saveTimeoutMs = deps.saveTimeoutMs ?? MANAGE_SAVE_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), saveTimeoutMs);

  let patchResponse: Response | null = null;
  let patchData: ManagePatchResponse | null = null;
  let patchFailed = false;

  try {
    patchResponse = await deps.fetch(patchUrl, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ draft: input.submitted }),
      signal: controller.signal,
    });
    patchData = await readJson<ManagePatchResponse>(patchResponse);
    if (patchData === null) {
      patchFailed = true;
    }
  } catch (error) {
    if (isAbortError(error)) {
      const reconciled = await reconcileUncertainSave({
        submitted: input.submitted,
        savedDraft: input.savedDraft,
        deps,
      });
      if (reconciled.kind === "success" || reconciled.kind === "concurrent_edit") {
        return reconciled;
      }
      return {
        kind: "timeout",
        message: `Saving took too long to finish. ${reconciled.message}`,
      };
    }
    patchFailed = true;
  } finally {
    clearTimeout(timer);
  }

  if (patchFailed || !patchResponse) {
    return reconcileUncertainSave({
      submitted: input.submitted,
      savedDraft: input.savedDraft,
      deps,
    });
  }

  if (patchResponse.status === 400) {
    return {
      kind: "validation_error",
      message: patchData?.error || "Unable to save changes.",
      errors: patchData?.errors ?? {},
    };
  }
  if (patchResponse.status === 401) {
    return {
      kind: "auth_error",
      message:
        patchData?.error ||
        "Your editing session has expired. Enter your Edit Key again.",
    };
  }
  if (patchResponse.status === 403) {
    return {
      kind: "forbidden",
      message: patchData?.error || "Invalid request.",
    };
  }
  if (patchResponse.status === 429) {
    return {
      kind: "rate_limit",
      message: patchData?.error || "Too many requests. Please wait and try again.",
    };
  }
  if (!patchResponse.ok) {
    return {
      kind: "server_error",
      message: patchData?.error || "Unable to save changes. Please try again.",
    };
  }

  return {
    kind: "success",
    slug: patchData?.slug ?? input.submitted.slug,
    publicCode: patchData?.publicCode ?? "",
  };
}

/** Build a server draft snapshot for tests and reconciliation helpers. */
export function draftFromManagePageContent(
  content: Parameters<typeof pageToDraft>[0]
): PageDraft {
  return pageToDraft(content);
}