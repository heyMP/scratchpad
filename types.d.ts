declare function log(...args: any[]): void;
declare function clear(): void;
declare function writeFile(string, any): Promise<void>;
declare function appendFile(string, any): Promise<void>;
declare function action(label: string, handler: () => void | Promise<void>): () => void;
declare function action(label: string): Promise<void>;
declare function action<const T extends readonly string[]>(choices: T): Promise<T[number]>;
