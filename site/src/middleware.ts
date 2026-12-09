// Japanese-first section labels on Japanese pages.
// Runs at build time (static prerender). Every `.eyebrow` label that is still English
// on a Japanese page becomes: Japanese label + small English sub-label.
import { defineMiddleware } from 'astro:middleware';

const JA: Record<string, string> = {
  'About us': '私たちについて',
  'Why Good Create': '選ばれる理由',
  'Business': '事業紹介',
  'Technology': 'テクノロジー',
  'Global': 'グローバル展開',
  'Recognition': '受賞・実績',
  'Message': '代表メッセージ',
  'News': 'ニュース',
  'Newsroom': 'お知らせ',
  'Company': '企業情報',
  'Contact': 'お問い合わせ',
  'Get in touch': 'お問い合わせ',
  'Legal': '規約・ポリシー',
  'Solutions': 'ソリューション',
  'Digital services': 'デジタルサービス',
  'Key features': '主な特長',
  'Next solution': '次のソリューション',
  'At a glance': '概要',
  'How to build': '制作の流れ',
  'Screens': '画面イメージ',
  'Templates': 'テンプレート',
  'Why an app': 'アプリが必要な理由',
  '@POP built in': '@POP 搭載',
  'Support': 'サポート',
  'Not either / or': '二者択一ではなく',
  'Trust Center': 'セキュリティへの取り組み',
};

const EYEBROW = /(<span class="eyebrow(?![^"]*eyebrow--hero)[^"]*"[^>]*>)((?:<b[^>]*>[^<]*<\/b>)?)([^<]+)(<\/span>)/g;

export const onRequest = defineMiddleware(async (ctx, next) => {
  const res = await next();
  const path = ctx.url.pathname;
  const type = res.headers.get('content-type') ?? '';
  if (/(^|\/)en(\/|$)/.test(path) || !type.includes('text/html')) return res;
  const html = await res.text();
  const out = html.replace(EYEBROW, (all, open, num, text, close) => {
    const en = text.trim();
    const ja = JA[en];
    if (!ja) return all;
    return `${open}${num}<span class="eb-ja">${ja}</span><span class="eb-en" lang="en">${en}</span>${close}`;
  });
  return new Response(out, { status: res.status, headers: res.headers });
});
