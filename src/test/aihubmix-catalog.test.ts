import { describe, expect, it } from "vitest";
import { isChatModel, mapAihubmixModel } from "@/lib/aihubmix-catalog";

const devs = { "12": "OpenAI", "9": "Grok", "13": "Qwen" };

describe("AI Hub Mix import", () => {
  it("uses AI Hub Mix's per-million prices as upstream cost", () => {
    const r = mapAihubmixModel(
      { model_id: "gpt-4o", developer_id: 12, pricing: { input: 2.5, output: 10 } },
      devs,
    );
    expect([r.cost_input_per_m, r.cost_output_per_m]).toEqual([2.5, 10]);
  });
  it("names models provider/model with xAI for Grok", () => {
    expect(mapAihubmixModel({ model_id: "grok-4", developer_id: 9 }, devs).alias).toBe(
      "x-ai/grok-4",
    );
  });
  it("tags image generators so they are not offered for chat", () => {
    const r = mapAihubmixModel(
      { model_id: "qwen-image", developer_id: 13, types: "image_generation" },
      devs,
    );
    expect(isChatModel(r.tags)).toBe(false);
  });
  it("keeps text models chat-capable", () => {
    const r = mapAihubmixModel(
      { model_id: "gpt-4o", developer_id: 12, types: "llm", input_modalities: "text,image" },
      devs,
    );
    expect(isChatModel(r.tags)).toBe(true);
  });
});
