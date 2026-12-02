export const expires = ms => new Date(Date.now() + ms);
export const clean = value => typeof value === 'string' ? value.trim() : '';
