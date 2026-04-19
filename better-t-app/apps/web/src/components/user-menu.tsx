import { Button } from "@better-t-app/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@better-t-app/ui/components/dropdown-menu";
import { Skeleton } from "@better-t-app/ui/components/skeleton";
import { Link, useNavigate } from "@tanstack/react-router";

import { authClient } from "@/lib/auth-client";

export default function UserMenu() {
  const navigate = useNavigate();
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return <Skeleton className="h-9 w-24" />;
  }

  if (!session) {
    return (
      <Link to="/login">
        <Button
          variant="outline"
          className="rounded-xl border-primary/30 text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
        >
          サインイン
        </Button>
      </Link>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" className="rounded-xl border-primary/30 text-primary" />}>
        {session.user.name}
      </DropdownMenuTrigger>
      <DropdownMenuContent className="bg-card rounded-xl shadow-lg border-border/30">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="font-serif text-foreground">{session.user.name}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => navigate({ to: "/dashboard" })}>
            ダッシュボード
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => navigate({ to: "/dashboard/favorites" })}>
            お気に入り
          </DropdownMenuItem>
          {(session.user as { role?: string }).role === "admin" && (
            <DropdownMenuItem onClick={() => navigate({ to: "/admin" })}>
              管理画面
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={() => {
              authClient.signOut({
                fetchOptions: {
                  onSuccess: () => {
                    navigate({ to: "/" });
                  },
                },
              });
            }}
          >
            サインアウト
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
