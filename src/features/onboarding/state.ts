import type { FieldErrors } from "@/features/auth/schemas";

export type FormActionState = {
  status: "idle" | "error" | "success";
  message: string | null;
  fieldErrors?: FieldErrors;
};

export const idleFormState: FormActionState = {
  status: "idle",
  message: null,
};
