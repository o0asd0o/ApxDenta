const storage = new Map<string, unknown>();

const setItem = <T>(key: string, value: T): void => {
  storage.set(key, value);
};

const getItem = <T>(key: string): T | undefined =>
  storage.get(key) as T | undefined;

const removeItem = (key: string): void => {
  storage.delete(key);
};

const objectStorage = { setItem, getItem, removeItem };

export default objectStorage;
