export interface IRepository<E> {
    findAll(): Promise<E[]>;
    findById(id: number): Promise<E | null>;
    create(data: Omit<E, "id">): Promise<E>;
    update(id: number, data: Partial<E>): Promise<E | null>;
    delete(id: number): Promise<void>;
}
//# sourceMappingURL=IRepository.d.ts.map