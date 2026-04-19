import { useMutation } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { BookOpen, FlowerIcon, ImageIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@better-t-app/ui/components/button";

import { orpc } from "@/utils/orpc";

export const Route = createFileRoute("/quiz")({
  component: QuizPage,
});

type QuizMode = "flower_language" | "name" | "image";
type Question = {
  id: string;
  questionText: string;
  imageUrl: string | null;
  choices: { id: string; text: string }[];
};
type QuizResult = {
  score: number;
  total: number;
  details: { questionId: string; correct: boolean; correctChoiceId: string; plantId: string }[];
};

const MODES: { value: QuizMode; label: string; description: string; icon: React.ReactNode }[] = [
  {
    value: "flower_language",
    label: "花言葉クイズ",
    description: "花の名前から花言葉を当てよう",
    icon: <BookOpen size={22} />,
  },
  {
    value: "name",
    label: "花の名前クイズ",
    description: "花言葉から花の名前を当てよう",
    icon: <FlowerIcon size={22} />,
  },
  {
    value: "image",
    label: "花の画像クイズ",
    description: "画像から花の名前を当てよう",
    icon: <ImageIcon size={22} />,
  },
];

// --- Mode Selection ---
function ModeSelection({ onSelect }: { onSelect: (mode: QuizMode) => void }) {
  return (
    <div className="min-h-[calc(100svh-4rem)] bg-surface flex items-center justify-center px-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-10">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-primary/70 mb-2">
            Quiz
          </p>
          <h1 className="font-serif text-4xl font-medium text-foreground mb-2">
            クイズに挑戦！
          </h1>
          <p className="font-sans text-muted-foreground">モードを選んでスタート</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {MODES.map((m) => (
            <button
              key={m.value}
              type="button"
              onClick={() => onSelect(m.value)}
              className="group rounded-2xl bg-surface-lowest border border-border/20 p-6 text-left hover:border-primary/30 hover:shadow-[0_8px_30px_oklch(0.35_0.07_145/0.12)] transition-all duration-300"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                {m.icon}
              </div>
              <h3 className="font-serif text-lg font-medium text-foreground mb-1">{m.label}</h3>
              <p className="font-sans text-xs text-muted-foreground">{m.description}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// --- Quiz Session ---
function QuizSession({
  mode,
  questions,
  sessionId,
  onComplete,
}: {
  mode: QuizMode;
  questions: Question[];
  sessionId: string;
  onComplete: (result: QuizResult) => void;
}) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<{ questionId: string; choiceId: string }[]>([]);
  const [selected, setSelected] = useState<string | null>(null);

  const submitMut = useMutation({
    ...orpc.quiz.submit.mutationOptions(),
    onError: () => toast.error("送信に失敗しました"),
  });

  const current = questions[currentIdx];
  const isLast = currentIdx === questions.length - 1;

  const handleSelect = (choiceId: string) => {
    if (selected) return;
    setSelected(choiceId);
  };

  const handleNext = async () => {
    if (!selected) return;
    const newAnswers = [...answers, { questionId: current.id, choiceId: selected }];
    setAnswers(newAnswers);

    if (isLast) {
      const result = await submitMut.mutateAsync({ sessionId, mode, answers: newAnswers });
      onComplete(result);
    } else {
      setCurrentIdx((i) => i + 1);
      setSelected(null);
    }
  };

  return (
    <div className="min-h-[calc(100svh-4rem)] bg-surface flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-xl">
        {/* Progress */}
        <div className="flex items-center gap-3 mb-8">
          <div className="flex-1 h-1.5 bg-surface-container rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-500"
              style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
            />
          </div>
          <span className="font-sans text-xs text-muted-foreground shrink-0">
            {currentIdx + 1} / {questions.length}
          </span>
        </div>

        <div className="bg-surface-lowest rounded-3xl border border-border/20 p-6 sm:p-8">
          {/* Question image */}
          {current.imageUrl && (
            <div className="aspect-video rounded-2xl overflow-hidden mb-6 bg-surface-container">
              <img src={current.imageUrl} alt="question" className="w-full h-full object-cover" />
            </div>
          )}

          {/* Question text */}
          <h2 className="font-serif text-xl font-medium text-foreground mb-6 leading-relaxed">
            {current.questionText}
          </h2>

          {/* Choices */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            {current.choices.map((choice) => {
              let variant = "default";
              if (selected === choice.id) variant = "selected";
              return (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => handleSelect(choice.id)}
                  disabled={!!selected}
                  className={`rounded-xl border px-4 py-3 font-sans text-sm text-left transition-all duration-200 ${
                    selected === choice.id
                      ? "bg-primary border-primary text-primary-foreground shadow-[0_4px_15px_oklch(0.35_0.07_145/0.2)]"
                      : selected
                        ? "border-border/20 text-muted-foreground bg-surface-container cursor-not-allowed"
                        : "border-border/30 bg-surface hover:border-primary/40 hover:bg-primary/5"
                  }`}
                >
                  {choice.text}
                </button>
              );
            })}
          </div>

          <Button
            onClick={handleNext}
            disabled={!selected || submitMut.isPending}
            className="w-full rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-sans font-semibold h-11"
          >
            {isLast
              ? submitMut.isPending
                ? "採点中..."
                : "結果を見る"
              : "次の問題へ"}
          </Button>
        </div>
      </div>
    </div>
  );
}

// --- Quiz Result ---
function QuizResult({
  result,
  mode,
  onRetry,
}: {
  result: QuizResult;
  mode: QuizMode;
  onRetry: () => void;
}) {
  const navigate = useNavigate();
  const percentage = Math.round((result.score / result.total) * 100);
  const label =
    percentage === 100
      ? "パーフェクト！🎉"
      : percentage >= 70
        ? "すばらしい！"
        : percentage >= 40
          ? "もう少し！"
          : "次は頑張ろう！";

  return (
    <div className="min-h-[calc(100svh-4rem)] bg-surface flex items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <div className="bg-surface-lowest rounded-3xl border border-border/20 p-8 sm:p-10">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-primary/70 mb-4">
            Result
          </p>
          <div className="w-28 h-28 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <span className="font-serif text-4xl font-medium text-primary">
              {result.score}<span className="text-xl text-muted-foreground">/{result.total}</span>
            </span>
          </div>
          <h2 className="font-serif text-2xl font-medium text-foreground mb-1">{label}</h2>
          <p className="font-sans text-muted-foreground mb-8">正答率 {percentage}%</p>

          <div className="grid grid-cols-1 gap-3">
            <Button
              onClick={onRetry}
              className="rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-sans font-semibold h-11"
            >
              もう一度挑戦
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate({ to: "/plants" })}
              className="rounded-xl border-border/30 font-sans h-11"
            >
              花図鑑で復習する
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Main ---
function QuizPage() {
  const [phase, setPhase] = useState<"select" | "session" | "result">("select");
  const [selectedMode, setSelectedMode] = useState<QuizMode>("flower_language");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [sessionId, setSessionId] = useState("");
  const [result, setResult] = useState<QuizResult | null>(null);

  const startMut = useMutation({
    ...orpc.quiz.start.mutationOptions(),
    onSuccess: (data) => {
      setQuestions(data.questions);
      setSessionId(data.sessionId);
      setPhase("session");
    },
    onError: (e) => toast.error(e.message || "クイズの取得に失敗しました"),
  });

  const handleModeSelect = (mode: QuizMode) => {
    setSelectedMode(mode);
    startMut.mutate({ mode, count: 10 });
  };

  const handleComplete = (r: QuizResult) => {
    setResult(r);
    setPhase("result");
  };

  const handleRetry = () => {
    setPhase("select");
    setResult(null);
    setQuestions([]);
  };

  if (phase === "select" || startMut.isPending) {
    return startMut.isPending ? (
      <div className="min-h-[calc(100svh-4rem)] bg-surface flex items-center justify-center">
        <p className="font-serif text-xl text-muted-foreground animate-pulse">問題を準備中...</p>
      </div>
    ) : (
      <ModeSelection onSelect={handleModeSelect} />
    );
  }

  if (phase === "session") {
    return (
      <QuizSession
        mode={selectedMode}
        questions={questions}
        sessionId={sessionId}
        onComplete={handleComplete}
      />
    );
  }

  if (phase === "result" && result) {
    return <QuizResult result={result} mode={selectedMode} onRetry={handleRetry} />;
  }

  return null;
}

