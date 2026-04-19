import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ArrowLeft, Heart, HeartOff } from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { orpc } from "@/utils/orpc";

export const Route = createFileRoute("/dashboard/favorites")({
  component: FavoritesPage,
  beforeLoad: async () => {
    const session = await authClient.getSession();
    if (!session.data) {
      redirect({ to: "/login", throw: true });
    }
  },
});

function FavoritesPage() {
  const queryClient = useQueryClient();
  const favoritesQuery = useQuery(orpc.favorites.list.queryOptions());

  const removeMut = useMutation({
    ...orpc.favorites.remove.mutationOptions(),
    onSuccess: () => {
      queryClient.invalidateQueries(orpc.favorites.list.queryOptions());
      toast.success("お気に入りを解除しました");
    },
    onError: () => toast.error("解除に失敗しました"),
  });

  return (
    <div className="min-h-screen bg-surface">
      <div className="bg-surface-lowest border-b border-border/20">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 font-sans text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
          >
            <ArrowLeft size={14} />
            ダッシュボードに戻る
          </Link>
          <div className="flex items-center gap-3">
            <Heart size={20} className="text-secondary" />
            <h1 className="font-serif text-4xl font-medium text-foreground">お気に入り</h1>
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {favoritesQuery.isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: skeleton
              <div key={i} className="rounded-2xl bg-surface-container animate-pulse aspect-[4/3]" />
            ))}
          </div>
        ) : favoritesQuery.data?.length === 0 ? (
          <div className="text-center py-24">
            <p className="font-serif text-2xl text-muted-foreground mb-2">
              お気に入りがありません
            </p>
            <p className="font-sans text-sm text-muted-foreground mb-6">
              花図鑑から気になる花をお気に入りに追加しよう
            </p>
            <Link
              to="/plants"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-sans font-semibold text-sm hover:bg-primary/90 transition-colors"
            >
              花図鑑を見る
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {favoritesQuery.data?.map((plant) => (
              <div
                key={plant.id}
                className="group relative rounded-2xl overflow-hidden bg-surface-lowest border border-border/20 hover:border-primary/30 hover:shadow-[0_8px_30px_oklch(0.35_0.07_145/0.12)] transition-all duration-300"
              >
                <Link to="/plants/$plantId" params={{ plantId: plant.id }}>
                  <div className="aspect-[4/3] bg-surface-container overflow-hidden">
                    {plant.imageUrl ? (
                      <img
                        src={plant.imageUrl}
                        alt={plant.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">🌸</div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-serif text-base font-medium text-foreground">{plant.name}</h3>
                    {plant.nameEn && (
                      <p className="font-sans text-xs text-muted-foreground tracking-wide mt-0.5">
                        {plant.nameEn}
                      </p>
                    )}
                    {plant.flowerLanguages[0] && (
                      <p className="font-sans text-xs text-secondary mt-1.5 line-clamp-1">
                        「{plant.flowerLanguages[0].meaning}」
                      </p>
                    )}
                  </div>
                </Link>
                {/* Remove button */}
                <button
                  type="button"
                  onClick={() => removeMut.mutate({ plantId: plant.id })}
                  disabled={removeMut.isPending}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-surface-lowest/80 backdrop-blur-sm flex items-center justify-center text-secondary hover:bg-surface-lowest transition-colors border border-border/20"
                  aria-label="お気に入りから削除"
                >
                  <HeartOff size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

