import { promiseAllSeqInput } from "./promiseAllSeq.ts";
import { assertEquals, assertRejects } from "@std/assert";
function echo<T>(inTake: T): Promise<T> {
  return new Promise((resolve, reject) => {
    if (inTake instanceof Error) {
      reject(inTake);
    }
    setTimeout(() => {
      resolve(inTake);
    }, 10);
  });
}
function change<T>(inTake: T): Promise<{ echo: T }> {
  return new Promise((res, rej) => {
    if (inTake instanceof Error) {
      rej(inTake);
    }
    setTimeout(() => {
      res({ echo: inTake });
    }, 10);
  });
}
Deno.test("promiseAllSeq", async (t) => {
  const doArray = (t: number) => Array(t).fill(undefined);
  await t.step("string", async () => {
    const data = doArray(10).map((_) => "Hallohallo");
    const echoData = await promiseAllSeqInput(data, echo, (i) => i);
    assertEquals(echoData, data);
  });
  await t.step("object", async () => {
    const dof = () => console.log("asdf");
    const object = {
      hello: "world",
      do: dof,
    };
    const datae = doArray(10).map((_) => ({
      do: dof,
      hello: "worldworld",
    }));
    const echoData = await promiseAllSeqInput(
      doArray(10).map((_) => object),
      echo,
      (i) => ({ do: i.do, hello: i.hello + i.hello }),
    );
    assertEquals(echoData, datae);
  });
  await t.step("with error in between", async () => {
    const string = "hallo";
    const err = new Error("testError");
    const newLocal = [
      err,
      string,
      err,
    ];
    await assertRejects(
      async () => {
        await promiseAllSeqInput<Error | string>(
          newLocal,
          echo,
          (_, _2) => "asdf",
        );
      },
      Error,
      "testError",
    );
  });
  await t.step("combine takes afterjob as the first argument", async () => {
    const data = doArray(10).map((_) => "hello");
    const datae = data.map((e) => ({
      echo: e,
    }));
    const dataa = await promiseAllSeqInput(data, change, (i) => i);
    assertEquals(datae, dataa);
  });
});
