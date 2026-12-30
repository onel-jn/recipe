export type Cuisine = "korean" | "chinese" | "western" | "japanese";

/** ["재료", "분량", "묶음 이름"] 묶음 이름은 빼도 된다 */
export type Ingredient = [name: string, amount: string, group?: string];

export interface Recipe {
  id: string;
  name: string;
  full?: string;
  cuisine: Cuisine;
  kind?: string;
  image: string;
  intro: string;
  tip?: string;
  aliases?: string[];
  spec?: [label: string, value: string][];
  post?: string;
  ingredients: Ingredient[];
  steps: string[];
  more?: { title: string; steps: string[] };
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
