export type ShoppingItem = {
  id: number;
  name: string;
  quantity: string | null;
  category: string | null;
  completed: boolean;
  created_at: string;
  updated_at: string;
};

export type ItemFormValues = {
  name: string;
  quantity: string;
  category: string;
};
