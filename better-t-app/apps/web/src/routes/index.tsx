import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Sparkles } from "lucide-react";

import { orpc } from "@/utils/orpc";

export const Route = createFileRoute("/")({
  component: HomeComponent,
});

function PlantPickupCard({ plant }: { plant: { id: string; name: string; nameEn: string | null; imageUrl: string | null; flowerLanguages: { meaning: string }[] } }) {
  return (
    <Link
      to="/plants/$plantId"
      params={{ plantId: plant.id }}
      className="group block rounded-2xl overflow-hidden bg-surface-lowest border border-border/20 hover:border-primary/30 hover:shadow-[0_8px_30px_oklch(0.35_0.07_145/0.12)] transition-all duration-300"
    >
      <div className="aspect-[4/3] bg-surface-container overflow-hidden">
        {plant.imageUrl ? (
          <img
            src={plant.imageUrl}
            alt={plant.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">🌸</div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-serif text-lg font-medium text-foreground">{plant.name}</h3>
        {plant.nameEn && (
          <p className="font-sans text-xs text-muted-foreground tracking-wide mt-0.5">{plant.nameEn}</p>
        )}
        {plant.flowerLanguages.length > 0 && (
          <p className="font-sans text-sm text-secondary mt-2 line-clamp-1">
            「{plant.flowerLanguages[0].meaning}」
          </p>
        )}
      </div>
    </Link>
  );
}

function HomeComponent() {
  const plantsQuery = useQuery(
    orpc.plants.list.queryOptions({ input: { page: 1, limit: 6 } }),
  );

  return (
    <div className="bg-surface">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,oklch(0.43_0.07_145/0.15),transparent)]" />
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-24 pb-20 text-center relative">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.25em] text-primary/70 mb-4">
            Your Bloom
          </p>
          <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-medium text-foreground leading-tight mb-6">
            花のことばを、
            <br />
            <span className="text-primary">見つけよう。</span>
          </h1>
          <p className="font-sans text-lg text-muted-foreground max-w-xl mx-auto mb-10 leading-relaxed">
            花言葉や植物の名前をクイズで楽しく学べる、
            <br />
            あなただけの花図鑑アプリです。
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/plants"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-primary text-primary-foreground font-sans font-semibold text-sm hover:bg-primary/90 transition-colors shadow-[0_4px_20px_oklch(0.35_0.07_145/0.25)]"
            >
              <BookOpen size={16} />
              花図鑑を見る
            </Link>
            <Link
              to="/quiz"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl border border-primary/30 text-primary font-sans font-semibold text-sm hover:bg-primary/5 transition-colors"
            >
              <Sparkles size={16} />
              クイズに挑戦
            </Link>
          </div>
        </div>
      </section>

      {/* Decorative divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      {/* Pickup plants */}
      <section className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-primary/70 mb-1">
              Pick up
            </p>
            <h2 className="font-serif text-3xl font-medium text-foreground">おすすめの花</h2>
          </div>
          <Link
            to="/plants"
            className="hidden sm:inline-flex items-center gap-1.5 font-sans text-sm text-primary hover:opacity-70 transition-opacity"
          >
            すべて見る <ArrowRight size={14} />
          </Link>
        </div>

        {plantsQuery.isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: skeleton
              <div key={i} className="rounded-2xl bg-surface-container animate-pulse aspect-[4/3]" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
            {plantsQuery.data?.items.map((plant) => (
              <PlantPickupCard key={plant.id} plant={plant} />
            ))}
          </div>
        )}

        <div className="mt-8 text-center sm:hidden">
          <Link
            to="/plants"
            className="inline-flex items-center gap-1.5 font-sans text-sm text-primary hover:opacity-70 transition-opacity"
          >
            すべて見る <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* Quiz CTA */}
      <section className="bg-surface-container">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <div className="rounded-3xl bg-primary/5 border border-primary/15 p-8 sm:p-12 flex flex-col sm:flex-row items-center gap-8">
            <div className="flex-1 text-center sm:text-left">
              <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-primary/70 mb-2">
                Quiz
              </p>
              <h2 className="font-serif text-3xl font-medium text-foreground mb-3">
                花言葉クイズに挑戦！
              </h2>
              <p className="font-sans text-muted-foreground leading-relaxed">
                花の名前や花言葉を楽しく学べる3つのモード。
                <br />
                あなたはいくつ正解できる？
              </p>
            </div>
            <Link
              to="/quiz"
              className="shrink-0 inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-primary text-primary-foreground font-sans font-semibold text-sm hover:bg-primary/90 transition-colors shadow-[0_4px_20px_oklch(0.35_0.07_145/0.25)]"
            >
              <Sparkles size={16} />
              クイズを始める
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
