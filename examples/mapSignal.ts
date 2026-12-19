/// <reference path="../types.d.ts" />
clear();

class MapSignal<K, V> extends Map<K, V> {
  #controllers = new Set<ReadableStreamDefaultController<[K, V]>>();

  constructor(entries: Iterable<readonly [K, V]> = []) {
    super();
    for (const [key, value] of entries) super.set(key, value);
  }

  override set(key: K, value: V): this {
    super.set(key, value);
    for (const controller of this.#controllers) {
      controller.enqueue([key, value]);
    }
    return this;
  }

  changes(): ReadableStream<[K, V]> {
    let subscriber: ReadableStreamDefaultController<[K, V]>;
    return new ReadableStream<[K, V]>({
      start: (controller) => {
        subscriber = controller;
        this.#controllers.add(controller);
      },
      cancel: () => {
        this.#controllers.delete(subscriber);
      },
    });
  }
}

async function demo() {
  const scores = new MapSignal<string, number>();
  let count = 0;

  const increment = () => {
    count++;
    scores.set('Ada', count);
  }

  const listener = async (id: string) => {
    for await (const [name, score] of scores.changes()) {
      log(`${id}: `, name, score);
      if (score === 10) break;
    }
  }

  const interval = setInterval(increment, 1000);
  try {
    await Promise.all([listener('1'), listener('2'), listener('3')]);
  } finally {
    clearInterval(interval);
  }
}

void demo();
