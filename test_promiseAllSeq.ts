import { promiseAllSeq } from "./promiseAllSeq.ts";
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

Deno.test("promiseAllSeq", async (t) => {
  const doArray = (t: number) => Array(t).fill(undefined);
  await t.step("string", async () => {
    const data = doArray(10).map((_) => "Hallohallo");
    const echoData = await promiseAllSeq(
      doArray(10).map((_) => echo("Hallo")),
      (_) => Promise.resolve(_.toLowerCase()),
      (a, b) => a + b,
    );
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
    const echoData = await promiseAllSeq(
      doArray(10).map((_) => echo(object)),
      (_) => Promise.resolve({ do: dof, hello: "world" }),
      (a, b) => ({ do: dof, hello: a.hello + b.hello }),
    );
    assertEquals(echoData, datae);
  });
  await t.step("with error in between", async () => {
    const string = "hallo";
    const err = new Error("testError");
    const newLocal = [
      echo(err),
      echo(string),
      echo(err),
    ];
    await assertRejects(async () => {
      await promiseAllSeq<Error | string>(
        newLocal,
        (_) => Promise.resolve("sdf"),
        (_, _2) => "asdf",
      );
    }, Error);

    await Promise.allSettled(newLocal); // just for the test to not leak
  });
});
