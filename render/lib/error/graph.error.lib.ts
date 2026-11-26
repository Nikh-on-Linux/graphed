export class GroupNotFoundError extends Error {
  constructor(groupId: string) {
    super(`Function group not found: ${groupId}`);
    this.name = "GroupNotFoundError";
  }
}

export class GraphCycleError extends Error {
  constructor() {
    super("this diagram has a cycle");
    this.name = "DiagramCycleError";
  }
}
