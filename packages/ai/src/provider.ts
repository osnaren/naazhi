import type { Locale } from '@naazhi/core';
import { assertNoPii, type DailyFactGraph, type NaazhiFactGraph } from './fact-graph';

export type ProviderTier = 'deterministic' | 'local-device' | 'cloud-anonymized';

export interface ExplainRequest {
  readonly question: string;
  readonly locale: Locale;
  readonly facts: NaazhiFactGraph;
}

export interface ExplainResponse {
  readonly tier: ProviderTier;
  readonly text: string;
  readonly citations: readonly string[];
}

/**
 * Pluggable AI provider interface shared across Web (Chrome Prompt API / WebGPU) and
 * React Native (Apple Foundation Models / CoreML / Android ExecuTorch).
 */
export interface AIProvider {
  readonly id: string;
  readonly tier: ProviderTier;
  isAvailable(): Promise<boolean>;
  explain(request: ExplainRequest): Promise<ExplainResponse>;
}

/** Build a calm, respectful, strictly grounded bilingual prompt for any Tier 1 or Tier 2 LLM. */
export function buildGroundedPrompt(request: ExplainRequest): string {
  assertNoPii(request.facts);
  const langRule =
    request.locale === 'ta'
      ? 'Respond in natural, warm, neighbourly Tamil (தமிழ்).'
      : 'Respond in plain, warm English, preserving Tamil astronomical terms.';
  return [
    'You are Naazhi’s educational Tamil calendar & astronomy tutor.',
    langRule,
    'Rules:',
    '1. Use ONLY the verified numbers and times inside FACT_GRAPH. Never recalculate or invent times.',
    '2. Frame astrological ideas respectfully as what Tamil tradition holds — never fear-based predictions or paid remedies.',
    '3. Keep answers clear and concise (2–4 sentences).',
    '',
    `FACT_GRAPH: ${JSON.stringify(request.facts)}`,
    `QUESTION: ${request.question}`,
  ].join('\n');
}

const fmtClock = (iso: string, timeZone: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === 'ta' ? 'ta-IN' : 'en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone,
  }).format(new Date(iso));

function summarizeDaily(graph: DailyFactGraph): ExplainResponse {
  const { locale, city, tamilDate, daylight, householdGoodTimes, limbs } = graph;
  const rahu = `${fmtClock(daylight.rahuKalam.startIso, city.timeZone, locale)} – ${fmtClock(daylight.rahuKalam.endIso, city.timeZone, locale)}`;
  const good = householdGoodTimes
    .filter((w) => w.kind === 'nallaNeram')
    .map((w) => `${w.start} – ${w.end}`)
    .join(', ');

  const text =
    locale === 'ta'
      ? `${city.name} (${graph.civilDate} · ${tamilDate.month} ${tamilDate.day}): ராகு காலம் ${rahu}.${good ? ` நல்ல நேரம் ${good}.` : ''} திதி ${limbs.thithi}, நட்சத்திரம் ${limbs.nakshatram}.`
      : `${city.name} (${graph.civilDate} · ${tamilDate.month} ${tamilDate.day}): Rahu Kalam is ${rahu}.${good ? ` Nalla Neram: ${good}.` : ''} Thithi is ${limbs.thithi}, star is ${limbs.nakshatram}.`;

  return {
    tier: 'deterministic',
    text,
    citations: [daylight.rahuKalam.source, graph.methodNote],
  };
}

/**
 * Tier 0 Provider: 100% deterministic, zero-download, instant offline responses.
 * Always serves as the guaranteed fallback when local models are unavailable or opted out.
 */
export class DeterministicProvider implements AIProvider {
  readonly id = 'naazhi-deterministic-v1';
  readonly tier = 'deterministic' as const;

  async isAvailable(): Promise<boolean> {
    return true;
  }

  async explain(request: ExplainRequest): Promise<ExplainResponse> {
    assertNoPii(request.facts);
    if (request.facts.kind === 'daily-panchangam') {
      return summarizeDaily(request.facts);
    }
    const { running, yearConvention, locale } = request.facts;
    const end = running.antharamEndIso.slice(0, 10);
    const text =
      locale === 'ta'
        ? `தற்போது ${running.mahadasa} மகா தசை · ${running.bhukti} புக்தி · ${running.antharam} அந்தரம் (${end} வரை, ${yearConvention}).`
        : `Currently running ${running.mahadasa} Mahadasa · ${running.bhukti} Bhukti · ${running.antharam} Antharam (until ${end}, ${yearConvention}).`;
    return { tier: 'deterministic', text, citations: [`Vimshottari (${yearConvention})`] };
  }
}

interface ChromeLanguageModelApi {
  availability?: () => Promise<string>;
  create: (options?: { systemPrompt?: string }) => Promise<{
    prompt: (text: string) => Promise<string>;
    destroy?: () => void;
  }>;
}

/**
 * Tier 1 On-Device Provider adapter for Chrome Built-in Prompt API (Gemini Nano).
 * Falls back gracefully to Tier 0 if the browser lacks on-device model support.
 */
export class BrowserPromptApiProvider implements AIProvider {
  readonly id = 'chrome-prompt-api-local';
  readonly tier = 'local-device' as const;

  private getApi(): ChromeLanguageModelApi | null {
    const g = globalThis as unknown as { LanguageModel?: ChromeLanguageModelApi };
    return g.LanguageModel ?? null;
  }

  async isAvailable(): Promise<boolean> {
    const api = this.getApi();
    if (!api) return false;
    if (!api.availability) return true;
    try {
      const state = await api.availability();
      return state === 'available' || state === 'readily';
    } catch {
      return false;
    }
  }

  async explain(request: ExplainRequest): Promise<ExplainResponse> {
    const api = this.getApi();
    if (!api) return new DeterministicProvider().explain(request);
    const session = await api.create();
    try {
      const text = await session.prompt(buildGroundedPrompt(request));
      return {
        tier: 'local-device',
        text: text.trim(),
        citations: ['On-device local model · grounded in @naazhi/core'],
      };
    } finally {
      session.destroy?.();
    }
  }
}

/** Pick the highest-tier available provider, guaranteeing Tier 0 fallback. */
export async function resolveBestProvider(
  candidates: readonly AIProvider[] = [new BrowserPromptApiProvider(), new DeterministicProvider()],
): Promise<AIProvider> {
  for (const provider of candidates) {
    if (await provider.isAvailable()) return provider;
  }
  return new DeterministicProvider();
}
