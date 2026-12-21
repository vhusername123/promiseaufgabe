export async function promiseAllSeqInput<Input, Middle = Input, Output = Input>(
  items: ArrayLike<Input>,
  job: (item: Input) => Promise<Middle>,
  combine: (afterJob: Middle, beforeJob: Input) => Output,
): Promise<Output[]> {
  const returner: Output[] = [];
  for (let i = 0; i < items.length; i++) {
    try {
      const item = await items[i];
      const jobItem = job(item);
      returner.push(combine(await jobItem, item));
    } catch (e) {
      throw e;
    }
  }
  return returner;
}
