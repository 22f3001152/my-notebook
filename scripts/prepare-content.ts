import { prepareContent } from "../src/lib/content";
const prepared = await prepareContent();
console.log(
  `Prepared ${prepared.assets.length} eligible assets and ${prepared.routes.length} published routes${prepared.fixture ? " (NON-DEPLOYABLE FIXTURE)" : ""}.`,
);
