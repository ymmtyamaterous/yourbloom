import { createDb } from "./index";
import * as schema from "./schema";

const PLANTS_SEED = [
  {
    id: "plant_01",
    name: "桜",
    nameEn: "Cherry Blossom",
    nameScientific: "Prunus serrulata",
    description:
      "日本を代表する花木で、春に淡いピンク色の花を咲かせます。花見の文化と深く結びついており、日本の春の象徴とも言える存在です。短い開花期間も美しさの一部とされています。",
    imageUrl: "https://images.unsplash.com/photo-1522383225653-ed111181a951?w=800",
    categories: [{ id: "cat_01", name: "バラ科", type: "family" as const }],
    flowerLanguages: [
      { id: "fl_01_1", meaning: "精神の美", color: "pink" },
      { id: "fl_01_2", meaning: "優美な女性", color: "pink" },
      { id: "fl_01_3", meaning: "純潔", color: "white" },
    ],
  },
  {
    id: "plant_02",
    name: "バラ",
    nameEn: "Rose",
    nameScientific: "Rosa",
    description:
      "世界中で愛される花の女王。豊富な色彩と芳醇な香りが特徴で、観賞用・香料用として古くから栽培されてきました。色によって花言葉が異なるのも魅力です。",
    imageUrl: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800",
    categories: [{ id: "cat_01", name: "バラ科", type: "family" as const }],
    flowerLanguages: [
      { id: "fl_02_1", meaning: "愛情", color: "red" },
      { id: "fl_02_2", meaning: "純潔・無邪気", color: "white" },
      { id: "fl_02_3", meaning: "友情・親しみ", color: "yellow" },
    ],
  },
  {
    id: "plant_03",
    name: "ひまわり",
    nameEn: "Sunflower",
    nameScientific: "Helianthus annuus",
    description:
      "夏の太陽を思わせる鮮やかな黄色の大輪が特徴。太陽に向かって顔を向ける性質（向日性）から名前が付きました。種は食用・油料用としても広く利用されます。",
    imageUrl: "https://images.unsplash.com/photo-1470509037663-253afd7f0f51?w=800",
    categories: [{ id: "cat_02", name: "キク科", type: "family" as const }],
    flowerLanguages: [
      { id: "fl_03_1", meaning: "あなただけを見つめている", color: "yellow" },
      { id: "fl_03_2", meaning: "情熱", color: "yellow" },
    ],
  },
  {
    id: "plant_04",
    name: "チューリップ",
    nameEn: "Tulip",
    nameScientific: "Tulipa",
    description:
      "春を彩る球根植物。シンプルなカップ型の花が多色揃い、公園や庭に植えられます。オランダを代表する花として有名で、品種改良により多様な色が楽しめます。",
    imageUrl: "https://images.unsplash.com/photo-1455659817273-f96807779a8a?w=800",
    categories: [{ id: "cat_03", name: "ユリ科", type: "family" as const }],
    flowerLanguages: [
      { id: "fl_04_1", meaning: "愛の告白", color: "red" },
      { id: "fl_04_2", meaning: "失われた愛", color: "yellow" },
      { id: "fl_04_3", meaning: "新しい愛", color: "white" },
    ],
  },
  {
    id: "plant_05",
    name: "ラベンダー",
    nameEn: "Lavender",
    nameScientific: "Lavandula angustifolia",
    description:
      "紫色の穂状の花と清涼感ある香りが特徴のハーブ。アロマテラピーや入浴剤など幅広く利用されます。フランスのプロヴァンス地方の広大なラベンダー畑が有名です。",
    imageUrl: "https://images.unsplash.com/photo-1499613991355-4c8f8bddaa9f?w=800",
    categories: [
      { id: "cat_04", name: "シソ科", type: "family" as const },
      { id: "cat_05", name: "ハーブ", type: "tag" as const },
    ],
    flowerLanguages: [
      { id: "fl_05_1", meaning: "沈黙", color: "purple" },
      { id: "fl_05_2", meaning: "あなたを待っています", color: "purple" },
    ],
  },
  {
    id: "plant_06",
    name: "コスモス",
    nameEn: "Cosmos",
    nameScientific: "Cosmos bipinnatus",
    description:
      "秋の空に揺れる可憐な花。ギリシャ語の「宇宙・秩序」を意味する名前の通り、整った花びらが美しい。ピンク・白・赤など多彩な色で秋の野原を彩ります。",
    imageUrl: "https://images.unsplash.com/photo-1589994965851-a8f479c573a9?w=800",
    categories: [{ id: "cat_02", name: "キク科", type: "family" as const }],
    flowerLanguages: [
      { id: "fl_06_1", meaning: "乙女の真心", color: "pink" },
      { id: "fl_06_2", meaning: "調和", color: "pink" },
    ],
  },
  {
    id: "plant_07",
    name: "アジサイ",
    nameEn: "Hydrangea",
    nameScientific: "Hydrangea macrophylla",
    description:
      "梅雨の季節に咲く、日本原産の花木。土壌のpHにより青・紫・ピンクと花色が変わることから「七変化」とも呼ばれます。丸く集まった小花が印象的です。",
    imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800",
    categories: [{ id: "cat_06", name: "アジサイ科", type: "family" as const }],
    flowerLanguages: [
      { id: "fl_07_1", meaning: "移り気", color: "blue" },
      { id: "fl_07_2", meaning: "家族の絆", color: "pink" },
    ],
  },
  {
    id: "plant_08",
    name: "スミレ",
    nameEn: "Violet",
    nameScientific: "Viola mandshurica",
    description:
      "春の野原や道端に咲く小さな花。深い紫色が特徴で、ヨーロッパでは古くから愛された花のひとつ。ナポレオンが好んだ花としても知られています。",
    imageUrl: "https://images.unsplash.com/photo-1559181567-c3190b8a8c02?w=800",
    categories: [{ id: "cat_07", name: "スミレ科", type: "family" as const }],
    flowerLanguages: [
      { id: "fl_08_1", meaning: "誠実", color: "purple" },
      { id: "fl_08_2", meaning: "小さな幸せ", color: "purple" },
    ],
  },
  {
    id: "plant_09",
    name: "カーネーション",
    nameEn: "Carnation",
    nameScientific: "Dianthus caryophyllus",
    description:
      "母の日の定番として有名なフリル状の花。ギリシャ語の「神の花」に由来する名前を持ちます。一年中流通しており、赤・ピンク・白・黄など豊富な色があります。",
    imageUrl: "https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?w=800",
    categories: [{ id: "cat_08", name: "ナデシコ科", type: "family" as const }],
    flowerLanguages: [
      { id: "fl_09_1", meaning: "母への愛", color: "red" },
      { id: "fl_09_2", meaning: "純粋な愛情", color: "white" },
    ],
  },
  {
    id: "plant_10",
    name: "タンポポ",
    nameEn: "Dandelion",
    nameScientific: "Taraxacum officinale",
    description:
      "春から初夏にかけて道端や野原に咲く身近な花。綿毛状の種子を風に乗せて広がる様子が印象的。葉や根は薬草・食用としても古くから利用されてきました。",
    imageUrl: "https://images.unsplash.com/photo-1591198936750-16d8e15edb9e?w=800",
    categories: [{ id: "cat_02", name: "キク科", type: "family" as const }],
    flowerLanguages: [
      { id: "fl_10_1", meaning: "愛の神託", color: "yellow" },
      { id: "fl_10_2", meaning: "幸福", color: "yellow" },
    ],
  },
];

const CATEGORIES_SEED = [
  { id: "cat_01", name: "バラ科", type: "family" as const },
  { id: "cat_02", name: "キク科", type: "family" as const },
  { id: "cat_03", name: "ユリ科", type: "family" as const },
  { id: "cat_04", name: "シソ科", type: "family" as const },
  { id: "cat_05", name: "ハーブ", type: "tag" as const },
  { id: "cat_06", name: "アジサイ科", type: "family" as const },
  { id: "cat_07", name: "スミレ科", type: "family" as const },
  { id: "cat_08", name: "ナデシコ科", type: "family" as const },
  { id: "cat_09", name: "春の花", type: "tag" as const },
  { id: "cat_10", name: "夏の花", type: "tag" as const },
  { id: "cat_11", name: "秋の花", type: "tag" as const },
];

export async function seed() {
  const db = createDb();

  console.log("🌱 Seeding database...");

  // Categories
  for (const cat of CATEGORIES_SEED) {
    await db
      .insert(schema.category)
      .values(cat)
      .onConflictDoNothing({ target: schema.category.id });
  }
  console.log("✅ Categories seeded");

  // Plants
  for (const p of PLANTS_SEED) {
    await db
      .insert(schema.plant)
      .values({
        id: p.id,
        name: p.name,
        nameEn: p.nameEn,
        nameScientific: p.nameScientific,
        description: p.description,
        imageUrl: p.imageUrl,
      })
      .onConflictDoNothing({ target: schema.plant.id });

    // Flower languages
    for (const fl of p.flowerLanguages) {
      await db
        .insert(schema.flowerLanguage)
        .values({
          id: fl.id,
          plantId: p.id,
          meaning: fl.meaning,
          color: fl.color,
        })
        .onConflictDoNothing({ target: schema.flowerLanguage.id });
    }

    // Plant categories (junction)
    const seenCatIds = new Set<string>();
    for (const cat of p.categories) {
      if (seenCatIds.has(cat.id)) continue;
      seenCatIds.add(cat.id);
      await db
        .insert(schema.plantCategory)
        .values({ plantId: p.id, categoryId: cat.id })
        .onConflictDoNothing();
    }
  }
  console.log("✅ Plants seeded");

  // Quiz questions
  const quizSeeds = [
    {
      id: "qq_01",
      plantId: "plant_01",
      mode: "flower_language" as const,
      questionText: "桜の花言葉はどれでしょう？",
      choices: [
        { id: "qc_01_1", text: "精神の美", isCorrect: true },
        { id: "qc_01_2", text: "愛情", isCorrect: false },
        { id: "qc_01_3", text: "情熱", isCorrect: false },
        { id: "qc_01_4", text: "移り気", isCorrect: false },
      ],
    },
    {
      id: "qq_02",
      plantId: "plant_02",
      mode: "flower_language" as const,
      questionText: "赤いバラの花言葉はどれでしょう？",
      choices: [
        { id: "qc_02_1", text: "愛情", isCorrect: true },
        { id: "qc_02_2", text: "精神の美", isCorrect: false },
        { id: "qc_02_3", text: "沈黙", isCorrect: false },
        { id: "qc_02_4", text: "誠実", isCorrect: false },
      ],
    },
    {
      id: "qq_03",
      plantId: "plant_03",
      mode: "name" as const,
      questionText: "「あなただけを見つめている」という花言葉を持つ花は？",
      choices: [
        { id: "qc_03_1", text: "ひまわり", isCorrect: true },
        { id: "qc_03_2", text: "チューリップ", isCorrect: false },
        { id: "qc_03_3", text: "ラベンダー", isCorrect: false },
        { id: "qc_03_4", text: "コスモス", isCorrect: false },
      ],
    },
    {
      id: "qq_04",
      plantId: "plant_04",
      mode: "flower_language" as const,
      questionText: "赤いチューリップの花言葉はどれでしょう？",
      choices: [
        { id: "qc_04_1", text: "愛の告白", isCorrect: true },
        { id: "qc_04_2", text: "母への愛", isCorrect: false },
        { id: "qc_04_3", text: "乙女の真心", isCorrect: false },
        { id: "qc_04_4", text: "家族の絆", isCorrect: false },
      ],
    },
    {
      id: "qq_05",
      plantId: "plant_05",
      mode: "name" as const,
      questionText: "「沈黙」という花言葉を持つ紫色のハーブは？",
      choices: [
        { id: "qc_05_1", text: "ラベンダー", isCorrect: true },
        { id: "qc_05_2", text: "スミレ", isCorrect: false },
        { id: "qc_05_3", text: "アジサイ", isCorrect: false },
        { id: "qc_05_4", text: "コスモス", isCorrect: false },
      ],
    },
    {
      id: "qq_06",
      plantId: "plant_06",
      mode: "flower_language" as const,
      questionText: "コスモスの花言葉はどれでしょう？",
      choices: [
        { id: "qc_06_1", text: "乙女の真心", isCorrect: true },
        { id: "qc_06_2", text: "愛の神託", isCorrect: false },
        { id: "qc_06_3", text: "小さな幸せ", isCorrect: false },
        { id: "qc_06_4", text: "純潔", isCorrect: false },
      ],
    },
    {
      id: "qq_07",
      plantId: "plant_07",
      mode: "name" as const,
      questionText: "「移り気」という花言葉を持ち、梅雨時に咲く花は？",
      choices: [
        { id: "qc_07_1", text: "アジサイ", isCorrect: true },
        { id: "qc_07_2", text: "ラベンダー", isCorrect: false },
        { id: "qc_07_3", text: "桜", isCorrect: false },
        { id: "qc_07_4", text: "タンポポ", isCorrect: false },
      ],
    },
    {
      id: "qq_08",
      plantId: "plant_08",
      mode: "flower_language" as const,
      questionText: "スミレの花言葉はどれでしょう？",
      choices: [
        { id: "qc_08_1", text: "誠実", isCorrect: true },
        { id: "qc_08_2", text: "調和", isCorrect: false },
        { id: "qc_08_3", text: "情熱", isCorrect: false },
        { id: "qc_08_4", text: "純粋な愛情", isCorrect: false },
      ],
    },
    {
      id: "qq_09",
      plantId: "plant_09",
      mode: "name" as const,
      questionText: "「母への愛」という花言葉を持ち、母の日の定番の花は？",
      choices: [
        { id: "qc_09_1", text: "カーネーション", isCorrect: true },
        { id: "qc_09_2", text: "バラ", isCorrect: false },
        { id: "qc_09_3", text: "チューリップ", isCorrect: false },
        { id: "qc_09_4", text: "桜", isCorrect: false },
      ],
    },
    {
      id: "qq_10",
      plantId: "plant_10",
      mode: "flower_language" as const,
      questionText: "タンポポの花言葉はどれでしょう？",
      choices: [
        { id: "qc_10_1", text: "愛の神託", isCorrect: true },
        { id: "qc_10_2", text: "精神の美", isCorrect: false },
        { id: "qc_10_3", text: "誠実", isCorrect: false },
        { id: "qc_10_4", text: "純潔", isCorrect: false },
      ],
    },
  ];

  for (const q of quizSeeds) {
    await db
      .insert(schema.quizQuestion)
      .values({
        id: q.id,
        plantId: q.plantId,
        mode: q.mode,
        questionText: q.questionText,
      })
      .onConflictDoNothing({ target: schema.quizQuestion.id });

    for (const c of q.choices) {
      await db
        .insert(schema.quizChoice)
        .values({
          id: c.id,
          questionId: q.id,
          text: c.text,
          isCorrect: c.isCorrect,
        })
        .onConflictDoNothing({ target: schema.quizChoice.id });
    }
  }
  console.log("✅ Quiz questions seeded");

  console.log("🌸 Seed complete!");
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
