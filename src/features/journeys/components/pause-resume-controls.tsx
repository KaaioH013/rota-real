"use client";

import { useActionState } from "react";
import {
  pauseJourneyAction,
  resumeJourneyAction,
} from "@/features/journeys/actions";
import { idleFormState } from "@/features/onboarding/state";
import { Button } from "@/components/ui/button";

type PauseResumeControlsProps = {
  journeyId: string;
  paused: boolean;
};

export function PauseResumeControls({
  journeyId,
  paused,
}: PauseResumeControlsProps) {
  const action = paused ? resumeJourneyAction : pauseJourneyAction;
  const [state, formAction, pending] = useActionState(action, idleFormState);

  return (
    <form action={formAction} className="flex min-w-0 flex-1 flex-col gap-1">
      <input type="hidden" name="journeyId" value={journeyId} />
      <Button
        type="submit"
        variant="secondary"
        disabled={pending}
        className="min-h-12 w-full"
        aria-describedby={
          state.message ? "pause-resume-status" : undefined
        }
      >
        {pending
          ? paused
            ? "Retomando…"
            : "Pausando…"
          : paused
            ? "Retomar"
            : "Pausar"}
      </Button>
      {state.message ? (
        <p
          id="pause-resume-status"
          role={state.status === "error" ? "alert" : "status"}
          className={
            state.status === "error"
              ? "text-[11px] leading-4 text-danger"
              : "text-[11px] leading-4 text-success"
          }
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
