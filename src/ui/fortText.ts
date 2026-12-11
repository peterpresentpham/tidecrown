/** Plain-language siege progress: what this hit leaves and how many more such hits break the town. */
export function fortOutlook(fort: number, max: number, fortDamage: number): string {
  const after = Math.max(0, fort - fortDamage);
  if (after <= 0) return `Công sự ${fort} → 0/${max} · vỡ, quân cận chiến vào chiếm được`;
  const more = Math.ceil(after / Math.max(1, fortDamage));
  return `Công sự ${fort} → ${after}/${max} · còn ${more} đòn như vậy mới vỡ`;
}
