export function vercelRequestId(request: Request): string {
  return (
    request.headers.get("x-vercel-id") ??
    request.headers.get("x-request-id") ??
    "unknown"
  );
}

export function logManageStage(
  request: Request,
  stage: string,
  detail: Record<string, string | number | boolean | undefined>
): void {
  const payload = {
    route: "api/manage",
    requestId: vercelRequestId(request),
    stage,
    ...detail,
  };
  console.info(JSON.stringify(payload));
}