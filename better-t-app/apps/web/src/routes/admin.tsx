import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { BookOpen, Plus, Shield, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@better-t-app/ui/components/button";
import { Input } from "@better-t-app/ui/components/input";
import { Label } from "@better-t-app/ui/components/label";

import { authClient } from "@/lib/auth-client";
import { orpc } from "@/utils/orpc";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
  beforeLoad: async () => {
    const session = await authClient.getSession();
    if (!session.data) {
      redirect({ to: "/login", throw: true });
    }
    const role = (session.data?.user as { role?: string } | undefined)?.role;
    if (role !== "admin") {
      redirect({ to: "/", throw: true });
    }
    return { session };
  },
});

// ── Plants Tab ─────────────────────────────────────────────────────────────
function PlantsTab() {
  const queryClient = useQueryClient();
  const plantsQuery = useQuery(
    orpc.plants.list.queryOptions({ input: { page: 1, limit: 50 } }),
  );
  const deleteMut = useMutation({
    ...orpc.plants.delete.mutationOptions(),
    onSuccess: () => {
      queryClient.invalidateQueries(orpc.plants.list.queryOptions({ input: { page: 1, limit: 50 } }));
      toast.success("植物を削除しました");
    },
    onError: () => toast.error("削除に失敗しました"),
  });

  const [newPlant, setNewPlant] = useState({ name: "", nameEn: "", description: "" });
  const createMut = useMutation({
    ...orpc.plants.create.mutationOptions(),
    onSuccess: () => {
      queryClient.invalidateQueries(orpc.plants.list.queryOptions({ input: { page: 1, limit: 50 } }));
      setNewPlant({ name: "", nameEn: "", description: "" });
      toast.success("植物を追加しました");
    },
    onError: () => toast.error("追加に失敗しました"),
  });

  return (
    <div className="space-y-6">
      {/* Add form */}
      <div className="rounded-2xl bg-surface-lowest border border-border/20 p-6">
        <h2 className="font-serif text-lg font-medium mb-4 flex items-center gap-2">
          <Plus size={16} className="text-primary" /> 新しい植物を追加
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          <div>
            <Label className="font-sans text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground mb-1 block">
              和名 *
            </Label>
            <Input
              value={newPlant.name}
              onChange={(e) => setNewPlant((p) => ({ ...p, name: e.target.value }))}
              className="rounded-xl"
              placeholder="例: チューリップ"
            />
          </div>
          <div>
            <Label className="font-sans text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground mb-1 block">
              英名
            </Label>
            <Input
              value={newPlant.nameEn}
              onChange={(e) => setNewPlant((p) => ({ ...p, nameEn: e.target.value }))}
              className="rounded-xl"
              placeholder="例: Tulip"
            />
          </div>
          <div>
            <Label className="font-sans text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground mb-1 block">
              説明 *
            </Label>
            <Input
              value={newPlant.description}
              onChange={(e) => setNewPlant((p) => ({ ...p, description: e.target.value }))}
              className="rounded-xl"
              placeholder="植物の説明"
            />
          </div>
        </div>
        <Button
          onClick={() =>
            createMut.mutate({ name: newPlant.name, nameEn: newPlant.nameEn || undefined, description: newPlant.description, categoryIds: [], flowerLanguages: [] })
          }
          disabled={!newPlant.name || !newPlant.description || createMut.isPending}
          className="rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          {createMut.isPending ? "追加中..." : "追加"}
        </Button>
      </div>

      {/* List */}
      <div className="rounded-2xl bg-surface-lowest border border-border/20 overflow-hidden">
        <div className="px-6 py-4 border-b border-border/20">
          <h2 className="font-serif text-lg font-medium">植物一覧</h2>
        </div>
        <div className="divide-y divide-border/10">
          {plantsQuery.isLoading ? (
            <div className="p-6 text-center text-muted-foreground font-sans text-sm">読込中...</div>
          ) : (
            plantsQuery.data?.items.map((plant) => (
              <div key={plant.id} className="flex items-center gap-4 px-6 py-3">
                <div className="flex-1 min-w-0">
                  <p className="font-serif text-sm font-medium text-foreground">{plant.name}</p>
                  {plant.nameEn && (
                    <p className="font-sans text-xs text-muted-foreground">{plant.nameEn}</p>
                  )}
                </div>
                <Link
                  to="/plants/$plantId"
                  params={{ plantId: plant.id }}
                  className="font-sans text-xs text-primary hover:opacity-70 transition-opacity"
                >
                  詳細
                </Link>
                <button
                  type="button"
                  onClick={() => deleteMut.mutate({ id: plant.id })}
                  disabled={deleteMut.isPending}
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                  aria-label="削除"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ── Users Tab ──────────────────────────────────────────────────────────────
function UsersTab() {
  const queryClient = useQueryClient();
  const usersQuery = useQuery(
    orpc.users.list.queryOptions({ input: { page: 1, limit: 50 } }),
  );
  const updateRoleMut = useMutation({
    ...orpc.users.updateRole.mutationOptions(),
    onSuccess: () => {
      queryClient.invalidateQueries(orpc.users.list.queryOptions({ input: { page: 1, limit: 50 } }));
      toast.success("ロールを更新しました");
    },
    onError: () => toast.error("更新に失敗しました"),
  });

  return (
    <div className="rounded-2xl bg-surface-lowest border border-border/20 overflow-hidden">
      <div className="px-6 py-4 border-b border-border/20">
        <h2 className="font-serif text-lg font-medium">ユーザー一覧</h2>
      </div>
      <div className="divide-y divide-border/10">
        {usersQuery.isLoading ? (
          <div className="p-6 text-center text-muted-foreground font-sans text-sm">読込中...</div>
        ) : (
          usersQuery.data?.items.map((user) => (
            <div key={user.id} className="flex items-center gap-4 px-6 py-3">
              <div className="flex-1 min-w-0">
                <p className="font-sans text-sm font-medium text-foreground">{user.name}</p>
                <p className="font-sans text-xs text-muted-foreground">{user.email}</p>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full font-sans text-xs font-medium ${
                  user.role === "admin"
                    ? "bg-primary/10 text-primary"
                    : "bg-surface-container text-muted-foreground"
                }`}
              >
                {user.role}
              </span>
              <button
                type="button"
                onClick={() =>
                  updateRoleMut.mutate({
                    userId: user.id,
                    role: user.role === "admin" ? "user" : "admin",
                  })
                }
                disabled={updateRoleMut.isPending}
                className="font-sans text-xs text-primary hover:opacity-70 transition-opacity"
              >
                {user.role === "admin" ? "userに変更" : "adminに変更"}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ── Main ───────────────────────────────────────────────────────────────────
type Tab = "plants" | "users";

function AdminPage() {
  const [tab, setTab] = useState<Tab>("plants");

  const tabs: { value: Tab; label: string; icon: React.ReactNode }[] = [
    { value: "plants", label: "植物管理", icon: <BookOpen size={14} /> },
    { value: "users", label: "ユーザー管理", icon: <Users size={14} /> },
  ];

  return (
    <div className="min-h-screen bg-surface">
      <div className="bg-surface-lowest border-b border-border/20">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center gap-3 mb-2">
            <Shield size={20} className="text-primary" />
            <h1 className="font-serif text-4xl font-medium text-foreground">管理画面</h1>
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="flex gap-1 p-1 rounded-xl bg-surface-container w-fit mb-8">
          {tabs.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setTab(t.value)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-sans text-sm font-medium transition-colors ${
                tab === t.value
                  ? "bg-surface-lowest text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {tab === "plants" && <PlantsTab />}
        {tab === "users" && <UsersTab />}
      </div>
    </div>
  );
}

