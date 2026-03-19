export type Status = "to_read" | "reading" | "completed";
export type Priority = "high" | "medium" | "low";

export interface Tag {
  id: string;
  name: string;
}

export interface ListItem {
  id: string;
  title: string;
  author: string;
  status: Status;
  priority: Priority;
  completionDate?: string | null;
  isbn?: string | null;
  ownedOnKindle: boolean;
  tags?: Tag[];
}
