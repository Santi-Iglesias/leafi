import {
  createRateLimiter,
  handlePhraseGet,
  handlePhrasePost,
  type PhraseEnv,
} from "../src/lib/phraseServer.js";

const rateLimiter = createRateLimiter();

function readPhraseEnv(): PhraseEnv {
  return {
    NEBIUS_API_KEY: process.env.NEBIUS_API_KEY,
    NEBIUS_MODEL_ID: process.env.NEBIUS_MODEL_ID,
    NEBIUS_BASE_URL: process.env.NEBIUS_BASE_URL,
  };
}

export function GET(request: Request): Response {
  return handlePhraseGet(request, {
    env: readPhraseEnv(),
  });
}

export async function POST(request: Request): Promise<Response> {
  return handlePhrasePost(request, {
    env: readPhraseEnv(),
    rateLimiter,
  });
}
