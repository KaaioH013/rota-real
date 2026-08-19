import type { FieldErrors } from "@/features/auth/schemas";

export type AuthActionState = {
  status: "idle" | "error" | "success";
  message: string | null;
  fieldErrors?: FieldErrors;
};

export const idleAuthState: AuthActionState = {
  status: "idle",
  message: null,
};
