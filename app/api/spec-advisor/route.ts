import OpenAI from "openai";
import { type TorqueSpec } from "@/app/lib/torque-specs";

export const runtime = "nodejs";

type AdvisorRequestBody = {
  question?: unknown;
  specs?: unknown;
};

function isTorqueSpec(value: unknown): value is TorqueSpec {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.system === "string" &&
    typeof candidate.subsystem === "string" &&
    typeof candidate.component === "string" &&
    typeof candidate.boltSize === "string" &&
    typeof candidate.fastenerType === "string" &&
    typeof candidate.torqueNm === "number" &&
    typeof candidate.torqueFtLb === "number"
  );
}

function formatSpecs(specs: TorqueSpec[]) {
  return specs
    .map((spec, index) => {
      return [
        `${index + 1}. ${spec.system} > ${spec.subsystem} > ${spec.component}`,
        `Bolt size: ${spec.boltSize}`,
        `Fastener type: ${spec.fastenerType}`,
        `Torque: ${spec.torqueNm} Nm / ${spec.torqueFtLb} ft-lb`,
      ].join(" | ");
    })
    .join("\n");
}

function tokenizeQuestion(question: string) {
  return question
    .toLowerCase()
    .replace(/[^a-z0-9/#-]+/g, " ")
    .split(/\s+/)
    .filter(token => token.length > 1)
    .filter(
      token =>
        ![
          "the",
          "and",
          "for",
          "what",
          "best",
          "with",
          "bolt",
          "spec",
          "should",
          "use",
          "recommend",
          "closest",
          "current",
          "database",
        ].includes(token)
    );
}

function scoreSpec(spec: TorqueSpec, tokens: string[]) {
  const haystack = [
    spec.system,
    spec.subsystem,
    spec.component,
    spec.boltSize,
    spec.fastenerType,
  ]
    .join(" ")
    .toLowerCase();

  return tokens.reduce((score, token) => {
    if (haystack.includes(token)) {
      return score + 1;
    }

    return score;
  }, 0);
}

function buildFallbackAnswer(question: string, specs: TorqueSpec[]) {
  const tokens = tokenizeQuestion(question);
  const rankedSpecs = specs
    .map(spec => ({
      spec,
      score: scoreSpec(spec, tokens),
    }))
    .sort((left, right) => right.score - left.score);

  const bestMatch = rankedSpecs[0];
  const alternateMatches = rankedSpecs
    .slice(1, 3)
    .filter(entry => entry.score > 0)
    .map(entry => entry.spec.component);

  if (!bestMatch || bestMatch.score === 0) {
    return [
      "Recommendation: No confident match found in the current database.",
      "Match confidence: Low",
      `Why: None of the saved specs clearly matched the question "${question}".`,
      "Caution: Add a closer matching torque spec or verify directly against engineering documentation before using a value.",
    ].join("\n");
  }

  const confidence =
    bestMatch.score >= 3 ? "High" : bestMatch.score === 2 ? "Medium" : "Low";

  return [
    `Recommendation: ${bestMatch.spec.component} — ${bestMatch.spec.torqueNm} Nm / ${bestMatch.spec.torqueFtLb} ft-lb`,
    `Match confidence: ${confidence} (local fallback match)`,
    `Why: This was the closest saved spec based on the system, subsystem, component, bolt size, and fastener type keywords in your question. Matched entry: ${bestMatch.spec.system} > ${bestMatch.spec.subsystem} > ${bestMatch.spec.component} with a ${bestMatch.spec.boltSize} ${bestMatch.spec.fastenerType}.`,
    `Caution: This recommendation came from local matching because OPENAI_API_KEY is not configured. ${
      alternateMatches.length > 0
        ? `Other nearby entries: ${alternateMatches.join(", ")}. `
        : ""
    }Verify against engineering documentation before final use.`,
  ].join("\n");
}

export async function POST(request: Request) {
  let body: AdvisorRequestBody;

  try {
    body = (await request.json()) as AdvisorRequestBody;
  } catch {
    return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const question = typeof body.question === "string" ? body.question.trim() : "";
  const specs = Array.isArray(body.specs)
    ? body.specs.filter(isTorqueSpec)
    : [];

  if (!question) {
    return Response.json(
      { error: "Ask a question so the advisor can recommend a spec." },
      { status: 400 }
    );
  }

  if (specs.length === 0) {
    return Response.json(
      { error: "No torque specs were available for the advisor to analyze." },
      { status: 400 }
    );
  }

  if (!process.env.OPENAI_API_KEY) {
    return Response.json({
      answer: buildFallbackAnswer(question, specs),
      mode: "fallback",
    });
  }

  const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  try {
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL ?? "gpt-5",
      max_output_tokens: 450,
      input: [
        {
          role: "system",
          content:
            "You are an LHR motorsports torque-spec advisor. Use only the provided torque-spec catalog. If the catalog does not contain an exact answer, say that clearly, suggest the closest entries, and tell the user to verify against engineering documentation. Keep answers concise and practical. Format your answer with these labels: Recommendation, Match confidence, Why, Caution.",
        },
        {
          role: "user",
          content: [
            `Question: ${question}`,
            "",
            "Available torque-spec catalog:",
            formatSpecs(specs),
          ].join("\n"),
        },
      ],
    });

    const answer = response.output_text?.trim();

    if (!answer) {
      return Response.json(
        { error: "The advisor did not return any text." },
        { status: 502 }
      );
    }

    return Response.json({ answer, mode: "openai" });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "The advisor request failed.";

    return Response.json({ error: message }, { status: 500 });
  }
}
