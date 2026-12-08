/**
 * Share links for a post (docs/features/SITE.md#post-page): the networks the Gatsby template had,
 * as plain URLs, so sharing needs no third-party script.
 */
export interface ShareLink {
  network: string;
  href: string;
}

export function shareLinks(url: string, title: string, tags: readonly string[] = []): ShareLink[] {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const hashtags = tags.length ? `&hashtags=${encodeURIComponent(tags.join(','))}` : '';
  return [
    {
      network: 'X (Twitter)',
      href: `https://twitter.com/intent/tweet?url=${u}&text=${t}&via=willmendesneto${hashtags}`,
    },
    { network: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { network: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    {
      network: 'WhatsApp',
      href: `https://api.whatsapp.com/send?text=${encodeURIComponent(`${title} ${url}`)}`,
    },
  ];
}
