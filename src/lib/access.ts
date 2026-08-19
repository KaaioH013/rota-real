export function ownsResource(
  resourceUserId: string,
  actorUserId: string,
): boolean {
  return resourceUserId === actorUserId;
}
