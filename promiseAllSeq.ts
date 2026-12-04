export async function promiseAllSeq<T>(
  promises: ArrayLike<Promise<T>>,
  job: (item: T) => Promise<T>,
  combine: (beforeJob: T, afterJob: T) => T,
): Promise<T[]> {
  const returner: T[] = [];
  for (let i = 0; i < promises.length; i++) {
    try {
      const item = await promises[i];
      const jobItem = job(item);
      returner.push(combine(item, await jobItem));
    } catch (e) {
      throw e;
    }
  }
  return returner;
}
