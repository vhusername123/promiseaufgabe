export async function promiseAllSeqInput,<Input, Middle=Input, Output=Input>(
  promises: ArrayLike<Promise<Input>>,
  job: (item: Input) => Promise<Middle>,
  combine: (beforeJob: Input, afterJob: Middle) => Output,
): Promise<Output[]> {
  const returner: Output[] = [];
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
