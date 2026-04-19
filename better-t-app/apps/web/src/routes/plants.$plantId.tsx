import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, Heart, HeartOff } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@better-t-app/ui/components/button";

import { authClient } from "@/lib/auth-client";
import { orpc } from "@/utils/orpc";

export const Route = createFileRoute("/plants/$plantId")({
  component: PlantDetailPage,
});

function FlowerLanguageBadge({ meaning, color }: { meaning: string; color: string | null }) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-border/20 last:border-0">
      <div className="w-2 h-2 rounded-full bg-secondary mt-1.5 shrink-0" />
      <div>
        <p className="font-sans text-base text-foreground">{meaning}</p>
        {color && (
          <p className="font-sans text-xs text-muted-foreground mt-0.5">色: {color}</p>
        )}
      </div>
    </div>
  );
}

function PlantDetailPage() {
  const { plantId } = Route.useParams();
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();

  const plantQuery = useQuery(
    orpc.plants.get.queryOptions({ input: { id: plantId } }),
  );

  const favoritesQuery = useQuery({
    ...orpc.favorites.list.queryOptions(),
    enabled: !!session,
  });

  const isFavorited = favoritesQuery.data?.some((f) => f.id === plantId) ?? false;

  const addFavMut = useMutation({
    ...orpc.favorites.add.mutationOptions(),
    onSuccess: () => {
      queryClient.invalidateQueries(orpc.favorites.list.queryOptions());
      toast.success("お気に入りに追加しました");
    },
    onError: () => toast.error("お気に入りの追加に失敗しました"),
  });

  const removeFavMut = useMutation({
    ...orpc.favorites.remove.mutationOptions(),
    onSuccess: () => {
      queryClient.invalidateQueries(orpc.favorites.list.queryOptions());
      toast.success("お気に入りを解除しました");
    },
    onError: () => toast.error("お気に入りの解除に失敗しました"),
  });

  const handleFavoriteToggle = () => {
    if (!session) {
      toast.error("お気に入りにはサインインが必要です");
      return;
    }
    if (isFavorited) {
      removeFavMut.mutate({ plantId });
    } else {
      addFavMut.mutate({ plantId });
    }
  };

  if (plantQuery.isLoading) {
    return (
      <div className="min-h-screen bg-surface">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-6 w-32 bg-surface-container rounded" />
            <div className="aspect-[16/9] rounded-3xl bg-surface-container" />
            <div className="h-8 w-48 bg-surface-container rounded" />
            <div className="h-4 w-full bg-surface-container rounded" />
            <div className="h-4 w-3/4 bg-surface-container rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (plantQuery.error || !plantQuery.data) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="text-center">
          <p className="font-serif text-2xl text-muted-foreground mb-4">植物が見つかりませんでした</p>
          <Link to="/plants" className="font-sans text-sm text-primary underline">
            花図鑑に戻る
          </Link>
        </div>
      </div>
    );
  }

  const plant = plantQuery.data;
  const favPending = addFavMut.isPending || removeFavMut.isPending;

  return (
    <div className="min-h-screen bg-surface">
      <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Back */}
        <Link
          to="/plants"
          className="inline-flex items-center gap-2 font-sans text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft size={14} />
          花図鑑に戻る
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Image */}
          <div>
            <div className="aspect-square rounded-3xl overflow-hidden bg-surface-container">
              {plant.imageUrl ? (
                <img
                  src={plant.imageUrl}
                  alt={plant.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-8xl">
                  🌸
                </div>
              )}
            </div>

            {/* Categories */}
            {plant.categories.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {plant.categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to="/plants"
                    search={{ categoryId: cat.id }}
                    className="px-3 py-1 rounded-full font-sans text-xs font-medium border border-border/30 text-foreground/70 hover:border-primary/40 hover:text-primary transition-colors"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            <div className="flex items-start justify-between gap-4 mb-2">
              <div>
                <h1 className="font-serif text-4xl font-medium text-foreground leading-tight">
                  {plant.name}
                </h1>
                {plant.nameEn && (
                  <p className="font-sans text-sm text-muted-foreground tracking-wide mt-1">
                    {plant.nameEn}
                  </p>
                )}
                {plant.nameScientific && (
                  <p className="font-sans text-xs text-muted-foreground italic mt-0.5">
                    {plant.nameScientific}
                  </p>
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleFavoriteToggle}
                disabled={favPending}
                className={`shrink-0 rounded-xl gap-2 transition-colors ${
                  isFavorited
                    ? "bg-secondary/10 border-secondary/40 text-secondary hover:bg-secondary/20"
                    : "border-border/30 text-muted-foreground hover:border-primary/40 hover:text-primary"
                }`}
              >
                {isFavorited ? <HeartOff size={14} /> : <Heart size={14} />}
                {isFavorited ? "解除" : "お気に入り"}
              </Button>
            </div>

            {/* Description */}
            <p className="font-sans text-base text-foreground/80 leading-relaxed mt-4 mb-8">
              {plant.description}
            </p>

            {/* Flower languages */}
            {plant.flowerLanguages.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <BookOpen size={14} className="text-secondary" />
                  <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.15em] text-secondary">
                    花言葉
                  </h2>
                </div>
                <div className="rounded-2xl bg-surface-lowest border border-border/20 px-4 py-1">
                  {plant.flowerLanguages.map((fl) => (
                    <FlowerLanguageBadge key={fl.id} meaning={fl.meaning} color={fl.color} />
                  ))}
                </div>
              </div>
            )}

            {/* Quiz CTA */}
            <div className="mt-8 rounded-2xl bg-primary/5 border border-primary/15 p-4 flex items-center gap-4">
              <div className="flex-1">
                <p className="font-sans text-sm font-medium text-foreground">
                  この花の花言葉を覚えた？
                </p>
                <p className="font-sans text-xs text-muted-foreground mt-0.5">
                  クイズで確認してみよう
                </p>
              </div>
              <Link
                to="/quiz"
                className="shrink-0 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-sans text-sm font-semibold hover:bg-primary/90 transition-colors"
              >
                クイズへ
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
