// dsh-date-calc — 日期计算（DeepSeek Harness）。
// 日期间隔、日期加减、星期几。纯 Node。
import { defineTool } from "@deepseek-ai/dsh-tools";

const name = "日期计算";
const inject = ["tools"];

const WEEKDAYS = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];

async function apply(ctx, _config) {
  ctx.tools.register(defineTool({
    name: "date_diff",
    description:
      "计算两个日期之间的间隔（天数/小时数）。`from`、`to` 传 ISO/日期字符串；`unit` 传 day/hour（默认 day）。",
    parameters: {
      from: { type: "string", required: true, description: "起始日期。" },
      to: { type: "string", required: true, description: "结束日期。" },
      unit: { type: "string", enum: ["day", "hour"], description: "单位，默认 day。" },
    },
    output: {
      schema: {
        type: "object", additionalProperties: false,
        properties: { value: { type: "number", required: true }, unit: { type: "string", required: true }, human: { type: "string", required: true } },
      },
      render: (_args, value) => [{ type: "text", text: `${value.value} ${value.unit === "day" ? "天" : "小时"}（${value.human}）` }],
    },
    execute: async (args) => {
      const a = Date.parse(args.from), b = Date.parse(args.to);
      if (isNaN(a) || isNaN(b)) throw new Error("日期格式无效");
      const ms = b - a;
      const unit = args.unit || "day";
      const value = unit === "hour" ? Math.round(ms / 3600e3 * 100) / 100 : Math.round(ms / 86400e3 * 100) / 100;
      const human = ms > 0 ? "结束晚于开始" : ms < 0 ? "结束早于开始" : "相同";
      return { value, unit, human };
    },
  }));

  ctx.tools.register(defineTool({
    name: "date_add",
    description:
      "在日期上加减天数/月数，返回新日期（ISO）。`date` 传起始日期；`days`/`months` 传加减量（可为负）。",
    parameters: {
      date: { type: "string", required: true, description: "起始日期。" },
      days: { type: "integer", description: "加减天数。" },
      months: { type: "integer", description: "加减月数。" },
    },
    output: {
      schema: {
        type: "object", additionalProperties: false,
        properties: { result: { type: "string", required: true }, weekday: { type: "string", required: true } },
      },
      render: (_args, value) => [{ type: "text", text: `${value.result}（${value.weekday}）` }],
    },
    execute: async (args) => {
      const d = new Date(args.date);
      if (isNaN(d.getTime())) throw new Error("日期格式无效");
      if (args.months) d.setMonth(d.getMonth() + args.months);
      if (args.days) d.setDate(d.getDate() + args.days);
      return { result: d.toISOString().slice(0, 10), weekday: WEEKDAYS[d.getDay()] };
    },
  }));

  ctx.tools.register(defineTool({
    name: "weekday",
    description: "返回某日期是星期几。`date` 传日期字符串（默认今天）。",
    parameters: {
      date: { type: "string", description: "日期，默认今天。" },
    },
    output: {
      schema: { type: "object", additionalProperties: false, properties: { date: { type: "string", required: true }, weekday: { type: "string", required: true }, isWeekend: { type: "boolean", required: true } } },
      render: (_args, value) => [{ type: "text", text: `${value.date} 是 ${value.weekday}${value.isWeekend ? "（周末）" : ""}` }],
    },
    execute: async (args) => {
      const d = args.date ? new Date(args.date) : new Date();
      if (isNaN(d.getTime())) throw new Error("日期格式无效");
      const dow = d.getDay();
      return { date: d.toISOString().slice(0, 10), weekday: WEEKDAYS[dow], isWeekend: dow === 0 || dow === 6 };
    },
  }));
}

export { apply, inject, name };
