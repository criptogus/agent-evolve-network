import { defineSchedule, hourly, registerWorkflows } from "@lovable.dev/workflows-sdk";
import { indexnowSync } from "./indexnow-sync";

const indexnowHourly = defineSchedule({
  id: "indexnow-hourly",
  workflow: indexnowSync,
  cadence: hourly(),
  timeZone: "UTC",
  input: {},
  overlapPolicy: "skip",
});

export default registerWorkflows({ workflows: [indexnowSync], triggers: [indexnowHourly] });
