export interface IDocumentCacheOptions {
  ttlMs?: number;
}

export class DocumentCache<T> {
  private readonly resolved = new Map<string, { doc: T; expiresAt: number }>();
  private readonly inflight = new Map<string, Promise<T | null>>();
  private readonly versions = new Map<string, number>();
  private readonly ttlMs: number;

  constructor(
    private readonly fetcher: (id: string) => Promise<T | null>,
    options: IDocumentCacheOptions = {},
  ) {
    this.ttlMs = options.ttlMs ?? 5_000;
  }

  public async get(id: string): Promise<T | null> {
    const cached = this.resolved.get(id);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.doc;
    }

    const pending = this.inflight.get(id);
    if (pending) {
      return pending; // параллельный запрос ждёт тот же fetch
    }

    const version = this.versions.get(id) ?? 0;
    const promise = this.fetcher(id)
      .then((doc) => {
        // не записываем в кеш, если за время fetch кто-то сделал invalidate
        if (doc !== null && (this.versions.get(id) ?? 0) === version) {
          this.resolved.set(id, { doc, expiresAt: Date.now() + this.ttlMs });
        }
        return doc;
      })
      .finally(() => {
        if (this.inflight.get(id) === promise) {
          this.inflight.delete(id);
        }
      });

    this.inflight.set(id, promise);
    return promise;
  }

  public peek(id: string): T | null {
    const cached = this.resolved.get(id);
    return cached && cached.expiresAt > Date.now() ? cached.doc : null;
  }

  public invalidate(id: string): void {
    this.resolved.delete(id);
    this.versions.set(id, (this.versions.get(id) ?? 0) + 1);
  }
}
