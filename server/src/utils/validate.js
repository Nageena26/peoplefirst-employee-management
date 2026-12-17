export const clean = v => typeof v === 'string' ? v.trim() : '';

export const emailOK = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export function validateEmployee(b, creating = true) {
  for (const f of ['name', 'email', 'department', 'jobTitle'])
    if ((creating || b[f] !== undefined) && !clean(b[f]))
      return `${f} is required.`;

  if (b.email !== undefined && !emailOK(clean(b.email)))
    return 'Enter a valid email address.';

  if (b.status !== undefined && !['Active', 'On Leave', 'Inactive'].includes(b.status))
    return 'Choose a valid employment status.';

  if (b.phone !== undefined && clean(b.phone).length > 25)
    return 'Phone number is too long.';

  return null;
}