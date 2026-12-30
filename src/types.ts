export type Cuisine = "korean" | "chinese" | "western" | "japanese";

/** ["재료", "분량", "묶음 이름"] 묶음 이름은 빼도 된다 */
export type Ingredient = [name: string, amount: string, group?: string];

/** 문장만 쓰거나, ["문장", "사진 경로"]로 과정 사진을 함께 넣는다 */
export type Step = string | [text: string, image: string];

export interface Recipe {
  id: string;
  name: string;
  full?: string;
  cuisine: Cuisine;
  kind?: string;
  image: string;
  /** 저염저칼륨식 화면에도 나오는 메뉴. data/low.ts에 적으면 저절로 붙는다 */
  low?: boolean;
  /** 메뉴와 영양 수치를 참고한 책 */
  source?: string;
  /** 1인분에 든 양 [열량 kcal, 단백질 g, 나트륨 mg, 칼륨 mg, 인 mg]. 모르는 값은 null */
  nutrition?: [kcal: number | null, protein: number | null, sodium: number | null, potassium: number | null, phosphorus: number | null];
  intro: string;
  tip?: string;
  aliases?: string[];
  spec?: [label: string, value: string][];
  post?: string;
  /** 적어 둔 분량이 몇 인분인지. 적으면 인분으로 조절하고, 없으면 배수로 조절한다 */
  servings?: number;
  ingredients: Ingredient[];
  steps: Step[];
  more?: { title: string; steps: Step[] };
  /** 순서 아래에 모아 보여 주는 요령 */
  tips?: [topic: string, text: string][];
}

export type Block =
  | string
  | { list: string[] }
  | { steps: string[] }
  | { flow: string[] }
  | { table: string[][] }
  | { key: string };

export type Section = [title: string, ...blocks: Block[]];

export interface Post {
  id: string;
  category: string;
  title: string;
  image: string;
  intro: string;
  recipes: string[];
  sections: Section[];
}

/** ["재료", "어울리는 요리", "레시피에 쓴 재료 이름"] */
export type SeasonalFood = [name: string, dishes: string, ingredient?: string];

export interface Season {
  seafood: SeasonalFood[];
  vegetable: SeasonalFood[];
  fruit: SeasonalFood[];
}
