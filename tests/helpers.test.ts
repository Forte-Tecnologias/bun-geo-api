import { expect, test } from "bun:test";
import { nativeJsonResponse } from "../src/helpers";

test("native JSON is serialized once per record with independent responses", async () => {
  const city = { geoname_id: 3448439, names: { en: "São Paulo" } };
  let reads = 0;
  const record = {
    get city() {
      reads++;
      return city;
    },
  };

  const first = nativeJsonResponse(record);
  first.headers.set("Content-Type", "text/plain");
  expect(await first.text()).toBe(JSON.stringify({ city }));

  const next = nativeJsonResponse(record);
  expect(next.status).toBe(200);
  expect(next.headers.get("Content-Type")).toBe("application/json");
  expect(await next.text()).toBe(JSON.stringify({ city }));
  expect(reads).toBe(1);
  expect(await nativeJsonResponse({}).text()).toBe("{}");
});
