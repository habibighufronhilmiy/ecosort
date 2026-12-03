/** Admin writes require an explicit token; an empty token must never open the API. */
export function isAdminRequest(request: Request): boolean {
  const token = process.env.ADMIN_TOKEN;
  if (!token) return false;
  return request.headers.get('x-admin-token') === token;
}