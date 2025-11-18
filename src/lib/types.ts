import { Contract, Counterparty, ClauseSummary, Task } from '@prisma/client'

export type ContractWithRelations = Contract & {
  counterparty: Counterparty
  clauseSummaries: ClauseSummary[]
  tasks: Task[]
}

export type ContractListItem = Contract & {
  counterparty: Counterparty
  _count: {
    clauseSummaries: number
    tasks: number
  }
}
