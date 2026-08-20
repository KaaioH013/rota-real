import { logoutAction } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <Button type="submit" variant="danger" className="w-full sm:w-full">
        Sair da conta
      </Button>
    </form>
  );
}
