import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Heart, History, Trophy } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { orpc } from "@/utils/orpc";

export const Route = createFileRoute("/dashboard")({
  component: RouteComponent,
  beforeLoad: async () => {
    const session = await authClient.getSession();
    if (!session.data) {
      redirect({ to: "/login", throw: true });
    }
    return { session };
  },
});

const MODE_LABELS: Record<string, string> = {
  flower_language: "花言葉クイズ",
  name: "花の名前クイズ",
  image: "画像クイズ",
};

function RouteComponent() {
  const { session } = Route.useRouteContext();

  const favoritesQuery = useQuery(orpc.favorites.list.queryOptions());
  const historyQuery = useQuery(
    orpc.quiz.history.queryOptions({ input: { page: 1, limit: 5 } }),
  );

  const totalQuizzes = historyQuery.data?.total ?? 0;
  const avgScore =
    historyQuery.data && historyQuery.data.items.length > 0
      ? Math.round(
          (historyQuery.data.items.reduce((sum, r) => sum + r.score / r.total, 0) /
            historyQuery.data.items.length) *
            100,
        )
      : null;

  return (
    <div className="min-h-screen bg-surface">
      <div className="bg-surface-lowest border-b border-border/20">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-primary/70 mb-1">
            Dashboard
          </p>
          <h1 className="font-serif text-4xl font-medium text-foreground">
            こんにちは、{session.data?.user.name}さん
          </h1>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
          <div className="rounded-2xl bg-surface-lowest border border-border/20 p-5">
            <div className="flex items-center gap-2 mb-2">
              <Heart size={14} className="text-secondary" />
              <span className="font-sans text-xs text-muted-foreground uppercase tracking-wide">お気に入り</span>
            </div>
            <p className="font-serif text-3xl font-medium text-foreground">
              {favoritesQuery.data?.length ?? "—"}
            </p>
          </div>
          <div className="rounded-2xl bg-surface-lowest border border-border/20 p-5">
            <div className="flex items-center gap-2 mb-2">
              <History size={14} className="text-primary" />
              <span className="font-sans text-xs text-muted-foreground uppercase tracking-wide">クイズ回数</span>
            </div>
            <p className="font-serif text-3xl font-medium text-foreground">
              {totalQuizzes}
            </p>
          </div>
          <div className="rounded-2xl bg-surface-lowest border border-border/20 p-5 col-span-2 sm:col-span-1">
            <div className="flex items-center gap-2 mb-2">
              <Trophy size={14} className="text-tertiary" />
              <span className="font-sans text-xs text-muted-foreground uppercase tracking-wide">平均正答率</span>
            </div>
            <p className="font-serif text-3xl font-medium text-foreground">
              {avgScore !== null ? `${avgScore}%` : "—"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Favorites preview */}
          <div className="rounded-2xl bg-surface-lowest border border-border/20 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Heart size={14} className="text-secondary" />
                <h2 className="font-serif text-lg font-medium">お気に入り</h2>
              </div>
              <Link
                to="/dashboard/favorites"
                className="inline-flex items-center gap-1 font-sans text-xs text-primary hover:opacity-70 transition-opacity"
              >
                すべて見る <ArrowRight size={12} />
              </Link>
            </div>

            {favoritesQuery.isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 rounded-xl bg-surface-container animate-pulse" />
                ))}
              </div>
            ) : favoritesQuery.data?.length === 0 ? (
              <div className="text-center py-8">
                <p className="font-sans text-sm text-muted-foreground mb-3">
                  まだお気に入りがありません
                </p>
                <Link
                  to="/plants"
                  className="inline-flex items-center gap-1.5 font-sans text-xs text-primary hover:opacity-70 transition-opacity"
                >
                  <BookOpen size={12} />
                  花図鑑を見る
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {favoritesQuery.data?.slice(0, 5).map((plant) => (
                  <Link
                    key={plant.id}
                    to="/plants/$plantId"
                    params={{ plantId: plant.id }}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-surface-container transition-colors"
                  >
                    <div className="w-10 h-10 rounded-lg bg-surface-container overflow-hidden shrink-0">
                      {plant.imageUrl ? (
                        <img src={plant.imageUrl} alt={plant.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-lg">🌸</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-serif text-sm font-medium text-foreground truncate">{plant.name}</p>
                      {plant.flowerLanguages[0] && (
                        <p className="font-sans text-xs text-muted-foreground truncate">
                          {plant.flowerLanguages[0].meaning}
                        </p>
                      )}
                    </div>
                    <ArrowRight size={12} className="text-muted-foreground shrink-0" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Quiz history */}
          <div className="rounded-2xl bg-surface-lowest border border-border/20 p-6">
            <div className="flex items-center gap-2 mb-4">
              <History size={14} className="text-primary" />
              <h2 className="font-serif text-lg font-medium">クイズ履歴</h2>
            </div>

            {historyQuery.isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-14 rounded-xl bg-surface-container animate-pulse" />
                ))}
              </div>
            ) : historyQuery.data?.items.length === 0 ? (
              <div className="text-center py-8">
                <p className="font-sans text-sm text-muted-foreground mb-3">
                  まだクイズ履歴がありません
                </p>
                <Link
                  to="/quiz"
                  className="inline-flex items-center gap-1.5 font-sans text-xs text-primary hover:opacity-70 transition-opacity"
                >
                  クイズに挑戦する
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {historyQuery.data?.items.map((item) => {
                  const pct = Math.round((item.score / item.total) * 100);
                  return (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 p-3 rounded-xl bg-surface-container/50"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-sans text-sm font-medium text-foreground">
                          {MODE_LABELS[item.mode] ?? item.mode}
                        </p>
                        <p className="font-sans text-xs text-muted-foreground">
                          {new Date(item.playedAt).toLocaleDateString("ja-JP")}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-serif text-base font-medium text-foreground">
                          {item.score}/{item.total}
                        </p>
                        <p className={`font-sans text-xs ${pct >= 70 ? "text-primary" : "text-muted-foreground"}`}>
                          {pct}%
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
