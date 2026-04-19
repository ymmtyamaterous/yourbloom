import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useState } from "react";
import { z } from "zod";

import { Button } from "@better-t-app/ui/components/button";
import { Input } from "@better-t-app/ui/components/input";

import { orpc } from "@/utils/orpc";

export const Route = createFileRoute("/plants")({
  component: PlantsPage,
  validateSearch: z.object({
    keyword: z.string().optional(),
    categoryId: z.string().optional(),
    page: z.number().int().min(1).optional(),
  }),
});

type PlantItem = {
  id: string;
  name: string;
  nameEn: string | null;
  imageUrl: string | null;
  flowerLanguages: { meaning: string; color: string | null }[];
  categories: { id: string; name: string; type: string }[];
};

function PlantCard({ plant }: { plant: PlantItem }) {
  return (
    <Link
      to="/plants/$plantId"
      params={{ plantId: plant.id }}
      className="group block rounded-2xl overflow-hidden bg-surface-lowest border border-border/20 hover:border-primary/30 hover:shadow-[0_8px_30px_oklch(0.35_0.07_145/0.12)] transition-all duration-300"
    >
      <div className="aspect-[4/3] bg-surface-container overflow-hidden relative">
        {plant.imageUrl ? (
          <img
            src={plant.imageUrl}
            alt={plant.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl text-muted-foreground/30">
            🌸
          </div>
        )}
        {plant.categories.length > 0 && (
          <div className="absolute top-2 left-2 flex gap-1 flex-wrap">
            {plant.categories.slice(0, 2).map((c) => (
              <span
                key={c.id}
                className="px-2 py-0.5 rounded-full text-[10px] font-sans font-medium bg-surface-lowest/80 backdrop-blur-sm text-foreground/80 border border-border/20"
              >
                {c.name}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-serif text-lg font-medium text-foreground">{plant.name}</h3>
        {plant.nameEn && (
          <p className="font-sans text-xs text-muted-foreground tracking-wide mt-0.5">{plant.nameEn}</p>
        )}
        {plant.flowerLanguages.length > 0 && (
          <p className="font-sans text-sm text-secondary mt-2 line-clamp-1">
            「{plant.flowerLanguages.map((f) => f.meaning).join("・")}」
          </p>
        )}
      </div>
    </Link>
  );
}

function PlantsPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const [inputKeyword, setInputKeyword] = useState(search.keyword ?? "");
  const page = search.page ?? 1;

  // debounce keyword into URL
  useEffect(() => {
    const timer = setTimeout(() => {
      navigate({ search: (prev) => ({ ...prev, keyword: inputKeyword || undefined, page: 1 }) });
    }, 400);
    return () => clearTimeout(timer);
  }, [inputKeyword, navigate]);

  const plantsQuery = useQuery(
    orpc.plants.list.queryOptions({
      input: {
        page,
        limit: 18,
        keyword: search.keyword,
        categoryId: search.categoryId,
      },
    }),
  );

  const categoriesQuery = useQuery(orpc.categories.list.queryOptions());

  return (
    <div className="bg-surface min-h-screen">
      {/* Page header */}
      <div className="bg-surface-lowest border-b border-border/20">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-primary/70 mb-1">
            Encyclopedia
          </p>
          <h1 className="font-serif text-4xl font-medium text-foreground">花図鑑</h1>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar filters */}
          <aside className="w-full lg:w-64 shrink-0">
            {/* Search */}
            <div className="relative mb-6">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={inputKeyword}
                onChange={(e) => setInputKeyword(e.target.value)}
                placeholder="花の名前で検索..."
                className="pl-9 rounded-xl border-border/30 bg-surface-lowest"
              />
              {inputKeyword && (
                <button
                  type="button"
                  onClick={() => setInputKeyword("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Category filter */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <SlidersHorizontal size={13} className="text-muted-foreground" />
                <span className="font-sans text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                  カテゴリー
                </span>
              </div>
              <div className="flex flex-wrap lg:flex-col gap-2">
                <button
                  type="button"
                  onClick={() => navigate({ search: (prev) => ({ ...prev, categoryId: undefined, page: 1 }) })}
                  className={`text-left px-3 py-1.5 rounded-lg font-sans text-sm transition-colors ${
                    !search.categoryId
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground/70 hover:bg-surface-container"
                  }`}
                >
                  すべて
                </button>
                {categoriesQuery.data?.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      navigate({
                        search: (prev) => ({
                          ...prev,
                          categoryId: prev.categoryId === cat.id ? undefined : cat.id,
                          page: 1,
                        }),
                      })
                    }
                    className={`text-left px-3 py-1.5 rounded-lg font-sans text-sm transition-colors ${
                      search.categoryId === cat.id
                        ? "bg-primary text-primary-foreground"
                        : "text-foreground/70 hover:bg-surface-container"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Grid */}
          <div className="flex-1">
            {plantsQuery.isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
                {Array.from({ length: 9 }).map((_, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: skeleton
                  <div key={i} className="rounded-2xl bg-surface-container animate-pulse aspect-[4/3]" />
                ))}
              </div>
            ) : plantsQuery.data?.items.length === 0 ? (
              <div className="text-center py-24">
                <p className="font-serif text-2xl text-muted-foreground mb-2">見つかりませんでした</p>
                <p className="font-sans text-sm text-muted-foreground">
                  別のキーワードで検索してみてください
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
                  {plantsQuery.data?.items.map((plant) => (
                    <PlantCard key={plant.id} plant={plant} />
                  ))}
                </div>

                {/* Pagination */}
                {plantsQuery.data && plantsQuery.data.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-10">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => navigate({ search: (prev) => ({ ...prev, page: page - 1 }) })}
                      className="rounded-lg"
                    >
                      前へ
                    </Button>
                    <span className="font-sans text-sm text-muted-foreground px-3">
                      {page} / {plantsQuery.data.totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= plantsQuery.data.totalPages}
                      onClick={() => navigate({ search: (prev) => ({ ...prev, page: page + 1 }) })}
                      className="rounded-lg"
                    >
                      次へ
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

